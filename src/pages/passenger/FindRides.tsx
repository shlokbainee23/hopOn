import { Calendar, Car, ChevronDown, Clock, History, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { UX_MSG } from "@/constants/uxMessages";
import { RideCard, type RideCardBadge } from "@/components/ride/RideCard";
import { RouteLocationInput } from "@/components/routes/RouteLocationInput";
import { Input } from "@/components/ui/input";
import { getLastFromLocation, rememberLastFrom, useRecentRoutes } from "@/hooks/useRecentRoutes";
import { Skeleton } from "@/components/ui/skeleton";
import { usePusherChannel } from "@/hooks/usePusher";
import { expireStaleActiveRides, subscribeActiveRides, subscribeCompletedRides } from "@/services/firestore/rides";
import { useRideStore } from "@/store/useRideStore";
import type { Ride } from "@/types";
import { cn } from "@/utils/cn";
import { isActiveListingRide } from "@/utils/rideLifecycle";

function applyFindFilters(
  rides: Ride[],
  params: {
    fromQ: string;
    toQ: string;
    dateQ: string;
    vehicleFilter: "all" | "car" | "bike";
    acFilter: "all" | "ac" | "non";
    sort: "newest" | "price-asc" | "price-desc";
  },
): Ride[] {
  let r = [...rides];
  if (params.fromQ.trim()) {
    const q = params.fromQ.toLowerCase();
    r = r.filter((x) => x.from.toLowerCase().includes(q));
  }
  if (params.toQ.trim()) {
    const q = params.toQ.toLowerCase();
    r = r.filter((x) => x.to.toLowerCase().includes(q));
  }
  if (params.dateQ) {
    const target = new Date(params.dateQ).toDateString();
    r = r.filter((x) => new Date(x.departureTime).toDateString() === target);
  }
  if (params.vehicleFilter !== "all") {
    r = r.filter((x) => (x.vehicleType || x.vehicle) === params.vehicleFilter);
  }
  if (params.acFilter === "ac") r = r.filter((x) => x.isAC === true);
  if (params.acFilter === "non") r = r.filter((x) => x.isAC === false || x.isAC === undefined);

  if (params.sort === "price-asc") r.sort((a, b) => a.price - b.price);
  else if (params.sort === "price-desc") r.sort((a, b) => b.price - a.price);
  else r.sort((a, b) => new Date(b.departureTime).getTime() - new Date(a.departureTime).getTime());

  return r;
}

function pickCardBadge(
  rideId: string,
  cheapestId?: string,
  fastestId?: string,
  bestMatchId?: string,
): RideCardBadge | null {
  if (cheapestId && rideId === cheapestId) return "cheapest";
  if (fastestId && rideId === fastestId) return "fastest";
  if (bestMatchId && rideId === bestMatchId) return "best-match";
  return null;
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="w-full min-w-0 rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.03] py-12 text-center shadow-[0_1px_2px_rgba(0,0,0,0.25)]">
      <p className="hopon-body text-[15px] font-medium text-zinc-100">{message}</p>
    </div>
  );
}

function ActiveRidesGrid({
  rides,
  cheapestId,
  fastestId,
  popularId,
}: {
  rides: Ride[];
  cheapestId?: string;
  fastestId?: string;
  popularId?: string;
}) {
  return (
    <div className="w-full min-w-0">
      <div className="w-full">
        <div className="mt-4 grid w-full grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {rides.map((ride: Ride) => {
            const badge = pickCardBadge(ride.id, cheapestId, fastestId, popularId);
            const highlight = ride.id === popularId && !badge;
            return <RideCard key={ride.id} ride={ride} highlight={highlight} badge={badge} />;
          })}
        </div>
      </div>
    </div>
  );
}

function CompletedRidesSection({
  rides,
  embedded,
}: {
  rides: Ride[];
  /** When true, used inside tab slider (no outer section / duplicate heading). */
  embedded?: boolean;
}) {
  const card =
    rides.length === 0 ? (
      <div className="w-full rounded-2xl border border-white/[0.08] bg-white/[0.03] py-5 shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
        <div className="rounded-xl border border-dashed border-white/[0.08] bg-black/20 py-8 text-center text-[13px] text-white/45">
          No past rides match your current filters.
        </div>
      </div>
    ) : (
      <div className="w-full min-w-0">
        <div className="w-full">
          <div className="mt-4 grid w-full grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {rides.map((ride: Ride) => (
              <RideCard key={`done-${ride.id}`} ride={ride} completed />
            ))}
          </div>
        </div>
      </div>
    );

  if (embedded) {
    return (
      <div className="min-w-0">
        <p className="mb-4 text-[12px] leading-snug text-white/45">
          Past rides — view only; booking is closed. Same filters apply.
        </p>
        {card}
      </div>
    );
  }

  return (
    <section
      className="shrink-0 border-t border-white/[0.08] pt-6"
      aria-labelledby="find-past-rides-heading"
    >
      <header className="mb-4">
        <h2
          id="find-past-rides-heading"
          className="flex items-center gap-2 text-[15px] font-semibold leading-snug text-white"
        >
          <span
            className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-white/[0.08]"
            aria-hidden
          >
            <Clock className="h-3.5 w-3.5 text-white/55" />
          </span>
          Recently completed
        </h2>
        <p className="mb-0 mt-1 text-[12px] leading-snug text-white/45">
          Past rides — view only; booking is closed. Same filters apply.
        </p>
      </header>
      {card}
    </section>
  );
}

export default function FindRidesPage() {
  const { rides: storeRides, setRides, updateRideSeat, updateRideStatus } = useRideStore();
  const { recentRoutes, rememberPair } = useRecentRoutes();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [fromQ, setFromQ] = useState(() => getLastFromLocation());
  const [toQ, setToQ] = useState("");

  function applyRoutePair(f: string, t: string) {
    setFromQ(f);
    setToQ(t);
    rememberPair(f, t);
  }
  const [dateQ, setDateQ] = useState("");
  const [vehicleFilter, setVehicleFilter] = useState<"all" | "car" | "bike">("all");
  const [acFilter, setAcFilter] = useState<"all" | "ac" | "non">("all");
  const [sort, setSort] = useState<"newest" | "price-asc" | "price-desc">("newest");

  /** Re-evaluate expiry on an interval so listings drop without a full refresh */
  const [timeTick, setTimeTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setTimeTick((n) => n + 1), 45_000);
    return () => window.clearInterval(id);
  }, []);

  const [completedRides, setCompletedRides] = useState<Ride[]>([]);
  const [completedReady, setCompletedReady] = useState(false);
  const [activeTab, setActiveTab] = useState<"active" | "past">("active");

  useEffect(() => {
    const t = window.setTimeout(() => {
      const f = fromQ.trim();
      if (f) rememberLastFrom(f);
    }, 600);
    return () => window.clearTimeout(t);
  }, [fromQ]);

  useEffect(() => {
    void expireStaleActiveRides().catch((err) => {
      console.error("Firestore error:", err);
      toast.error(UX_MSG.genericError);
    });
  }, []);

  useEffect(() => {
    const unsub = subscribeActiveRides(
      (list) => {
        setLoadError(false);
        setRides(list);
        setLoading(false);
      },
      () => {
        setLoadError(true);
        setRides([]);
        setLoading(false);
        toast.error(UX_MSG.genericError);
      },
    );
    return () => unsub();
  }, [setRides]);

  useEffect(() => {
    const unsub = subscribeCompletedRides(
      24,
      (list) => {
        setCompletedRides(list);
        setCompletedReady(true);
      },
      () => {
        setCompletedRides([]);
        setCompletedReady(true);
      },
    );
    return () => unsub();
  }, []);

  usePusherChannel("public-rides", {
    "seat-updated": (data: unknown) => {
      const { rideId, seatsLeft } = data as { rideId: string; seatsLeft: number };
      if (rideId && typeof seatsLeft === "number") updateRideSeat(rideId, seatsLeft);
    },
    "ride-status-changed": (data: unknown) => {
      const { rideId, status } = data as { rideId: string; status: string };
      if (rideId && status) updateRideStatus(rideId, status as Ride["status"]);
    },
  });

  const baseList = storeRides;

  const listableActive = useMemo(() => baseList.filter(isActiveListingRide), [baseList, timeTick]);

  const filterParams = { fromQ, toQ, dateQ, vehicleFilter, acFilter, sort };

  const filtered = useMemo(
    () => applyFindFilters(listableActive, filterParams),
    [listableActive, fromQ, toQ, dateQ, vehicleFilter, acFilter, sort],
  );

  const filteredCompleted = useMemo(
    () => applyFindFilters(completedRides, filterParams),
    [completedRides, fromQ, toQ, dateQ, vehicleFilter, acFilter, sort],
  );

  const popularId = useMemo(() => {
    if (!filtered.length) return undefined;
    return [...filtered].sort((a, b) => a.price - b.price || b.seatsLeft - a.seatsLeft)[0]?.id;
  }, [filtered]);

  const cheapestId = useMemo(() => {
    if (!filtered.length) return undefined;
    const minP = Math.min(...filtered.map((x) => x.price));
    return filtered.find((x) => x.price === minP)?.id;
  }, [filtered]);

  const fastestId = useMemo(() => {
    if (!filtered.length) return undefined;
    const now = Date.now();
    const future = filtered.filter((x) => new Date(x.departureTime).getTime() > now);
    const pool = future.length ? future : filtered;
    const sorted = [...pool].sort((a, b) => new Date(a.departureTime).getTime() - new Date(b.departureTime).getTime());
    return sorted[0]?.id;
  }, [filtered]);

  const stats = useMemo(() => {
    const n = filtered.length;
    if (!n) return { count: 0, avgPrice: 0 };
    const sum = filtered.reduce((s, x) => s + x.price, 0);
    return { count: n, avgPrice: Math.round(sum / n) };
  }, [filtered]);

  const popularRoutes = useMemo(() => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date(startOfToday);
    endOfToday.setHours(23, 59, 59, 999);

    const m = new Map<string, { from: string; to: string; n: number; todayCount: number }>();
    for (const r of listableActive) {
      const k = `${r.from}→${r.to}`;
      const cur = m.get(k) ?? { from: r.from, to: r.to, n: 0, todayCount: 0 };
      cur.n += 1;
      const dep = new Date(r.departureTime);
      if (dep >= startOfToday && dep <= endOfToday) cur.todayCount += 1;
      m.set(k, cur);
    }
    return [...m.values()].sort((a, b) => b.n - a.n).slice(0, 4);
  }, [listableActive]);

  const activeTrendingKey = useMemo(() => {
    const f = fromQ.trim().toLowerCase();
    const t = toQ.trim().toLowerCase();
    if (!f || !t) return null;
    return `${f}→${t}`;
  }, [fromQ, toQ]);

  const fin =
    "filter-field-control h-[38px] min-h-[38px] border-white/10 bg-black/40 text-[13px] transition-[border-color] duration-200 hover:border-white/20 focus-visible:border-orange-500/40 focus-visible:shadow-none";

  /** Route combobox applies `.hopon-combobox-input` focus glow — avoid conflicting shadows */
  const finRoute =
    "filter-field-control hopon-combobox-input h-[38px] min-h-[38px] border-white/10 bg-black/50 text-[13px] font-medium transition-[border-color] duration-200 hover:border-white/20 focus-visible:!ring-0 focus-visible:border-orange-500/40";

  const sel =
    "filter-field-control hopon-select h-[38px] min-h-[38px] border-white/10 bg-black/40 py-0 text-[13px] transition-[border-color] duration-200 hover:border-white/20 focus-visible:border-orange-500/40 focus-visible:shadow-none";

  const cardSurface =
    "rounded-2xl border border-white/[0.08] bg-white/[0.03] shadow-[0_1px_2px_rgba(0,0,0,0.35)] transition-[border-color,box-shadow] duration-200 hover:border-white/[0.1]";

  const cardSurfaceAccent =
    "rounded-2xl border border-orange-500/[0.12] bg-gradient-to-br from-orange-500/[0.06] via-transparent to-transparent shadow-[0_1px_2px_rgba(0,0,0,0.35)] transition-[border-color,box-shadow] duration-200 hover:border-orange-500/[0.2]";

  return (
    <div className="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden pt-6">
      <div className="pointer-events-none absolute -left-20 top-0 h-64 w-64 rounded-full bg-brand-500/8 blur-[100px]" />
      <div className="pointer-events-none absolute right-0 top-1/3 h-48 w-48 rounded-full bg-brand-600/7 blur-[80px]" />

      <div className="flex min-h-0 w-full flex-1 flex-col">
        <div className="grid min-h-0 w-full flex-1 grid-cols-1 gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
          <div className="flex min-h-0 w-full min-w-0 flex-col gap-6">
            <div className="flex w-full justify-center">
              <div className="w-full max-w-[1100px] min-w-0">
              {loadError && (
                <div className="relative mb-4 shrink-0 rounded-2xl border border-amber-500/25 bg-amber-500/10 py-2.5 text-[11px] text-amber-100 shadow-sm md:text-xs">
                  <span className="font-semibold">Could not load rides.</span> Refresh and check your connection.
                </div>
              )}

            <div className={cn("relative w-full py-5 px-5", cardSurfaceAccent, loadError ? "mt-4" : "mt-0")}>
                <div className="space-y-4">
                  <div className="flex items-start gap-2.5">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                    <div>
                      <h2 className="text-[15px] font-semibold leading-snug text-white">Filters</h2>
                      <p className="text-[12px] leading-snug text-white/45">Refine routes, date, and vehicle</p>
                    </div>
                  </div>
                  <div className="filter-inputs-grid grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-6">
            <div className="min-w-0">
                <label className="hopon-label mb-0.5 block">From</label>
                <RouteLocationInput
                  mode="from"
                  value={fromQ}
                  onChange={setFromQ}
                  recentRoutes={recentRoutes}
                  onApplyPair={applyRoutePair}
                  placeholder="From…"
                  inputClassName={finRoute}
                />
              </div>
              <div className="min-w-0">
                <label className="hopon-label mb-0.5 block">To</label>
                <RouteLocationInput
                  mode="to"
                  value={toQ}
                  onChange={setToQ}
                  peerFromValue={fromQ}
                  recentRoutes={recentRoutes}
                  onApplyPair={applyRoutePair}
                  placeholder="To…"
                  inputClassName={finRoute}
                />
              </div>
              <div className="min-w-0">
                <label className="hopon-label mb-0.5 block">Date</label>
                <div className="relative">
                  <Calendar className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                  <Input type="date" value={dateQ} onChange={(e) => setDateQ(e.target.value)} className={cn(fin, "pl-8")} />
                </div>
              </div>
              <div className="min-w-0">
                <label className="hopon-label mb-0.5 block">Sort</label>
                <div className="relative">
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as typeof sort)}
                    className={cn(sel, "pr-7")}
                  >
                    <option value="newest">Newest</option>
                    <option value="price-asc">Price ↑</option>
                    <option value="price-desc">Price ↓</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                </div>
              </div>
              <div className="min-w-0">
                <label className="hopon-label mb-0.5 block">Vehicle</label>
                <div className="relative">
                  <Car className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                  <select
                    value={vehicleFilter}
                    onChange={(e) => setVehicleFilter(e.target.value as typeof vehicleFilter)}
                    className={cn(sel, "pl-8 pr-6")}
                  >
                    <option value="all">All</option>
                    <option value="car">Car</option>
                    <option value="bike">Bike</option>
                  </select>
                </div>
              </div>
              <div className="min-w-0">
                <label className="hopon-label mb-0.5 block">AC</label>
                <select
                  value={acFilter}
                  onChange={(e) => setAcFilter(e.target.value as typeof acFilter)}
                  className={sel}
                >
                  <option value="all">Any</option>
                  <option value="ac">AC</option>
                  <option value="non">Non-AC</option>
                </select>
              </div>
            </div>

                  {recentRoutes.length > 0 && (
                    <div className="border-t border-white/[0.08] pt-3">
                      <div className="mb-2 flex items-center gap-2">
                        <History className="h-3.5 w-3.5 text-white/40" />
                        <p className="hopon-label mb-0">Recent routes</p>
                      </div>
                      <ul className="flex flex-col gap-1.5 sm:flex-row sm:flex-wrap">
                        {recentRoutes.map((r) => (
                          <li key={`${r.from}-${r.to}-${r.at}`}>
                            <button
                              type="button"
                              title="Apply route and refresh results"
                              onClick={() => applyRoutePair(r.from, r.to)}
                              className={cn(
                                "w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-left text-[12px] font-medium text-zinc-200 transition-colors sm:w-auto",
                                "hover:border-orange-500/40 hover:bg-white/[0.04]",
                              )}
                            >
                              <span className="line-clamp-1">
                                {r.from} <span className="text-orange-500/90">→</span> {r.to}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              <div
                className="mt-4 w-full min-w-0 max-w-full shrink-0 text-[13px] leading-snug text-white/55"
                role="status"
                aria-live="polite"
                aria-label={`${stats.count} rides match${stats.count > 0 ? `, average ${stats.avgPrice} rupees per seat` : ""}`}
              >
                {stats.count === 0 ? (
                  <>0 rides match</>
                ) : stats.count === 1 ? (
                  <>
                    1 ride match <span className="text-white/35">·</span> avg{" "}
                    <span className="font-semibold text-orange-500">₹{stats.avgPrice}</span>/seat
                  </>
                ) : (
                  <>
                    {stats.count} rides match <span className="text-white/35">·</span> avg{" "}
                    <span className="font-semibold text-orange-500">₹{stats.avgPrice}</span>/seat
                  </>
                )}
              </div>

              <section className="w-full min-w-0 max-w-full" aria-label="Ride listings by status">
                <div className={cn("mt-4 p-5", cardSurfaceAccent)}>
                  <div
                    className={cn(
                      "inline-flex w-fit gap-2 rounded-xl p-1",
                      "bg-orange-500/[0.08] ring-1 ring-orange-500/[0.12]",
                    )}
                    role="tablist"
                    aria-label="Active or past rides"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === "active"}
                      onClick={() => setActiveTab("active")}
                      className={cn(
                        "rounded-lg px-4 py-2 text-[13px] font-medium transition-all",
                        activeTab === "active"
                          ? "bg-orange-600 text-white shadow"
                          : "text-gray-300 hover:bg-white/[0.06]",
                      )}
                    >
                      Active rides
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === "past"}
                      onClick={() => setActiveTab("past")}
                      className={cn(
                        "rounded-lg px-4 py-2 text-[13px] font-medium transition-all",
                        activeTab === "past"
                          ? "bg-orange-600 text-white shadow"
                          : "text-gray-300 hover:bg-white/[0.06]",
                      )}
                    >
                      Past rides
                    </button>
                  </div>

                  <div
                    className="relative mt-4 min-h-0 w-full min-w-0 max-w-full overflow-hidden"
                    role="tabpanel"
                    id="find-rides-tab-panel"
                    aria-live="polite"
                    aria-label={activeTab === "active" ? "Active rides" : "Past rides"}
                  >
                  <div
                    className={cn(
                      "flex w-[200%] items-start transition-transform duration-500 ease-in-out will-change-transform",
                      activeTab === "active" ? "translate-x-0" : "-translate-x-1/2",
                    )}
                  >
                    <div className="flex w-1/2 min-h-0 min-w-0 shrink-0 flex-col">
                      {loading ? (
                        <div className="w-full min-w-0">
                          <div className="w-full">
                            <div className="mt-4 grid w-full grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                              {Array.from({ length: 6 }).map((_, i) => (
                                <Skeleton
                                  key={i}
                                  className="min-h-[200px] h-full min-w-0 rounded-xl border border-white/10 bg-[#0f0f0f]"
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                      ) : listableActive.length === 0 ? (
                        <EmptyState message="No active rides available" />
                      ) : filtered.length === 0 ? (
                        <div
                          className={cn(
                            "w-full min-w-0 rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.03] py-12 text-center shadow-[0_1px_2px_rgba(0,0,0,0.25)]",
                          )}
                        >
                          <p className="hopon-body text-[15px] text-zinc-100">{UX_MSG.noRidesMatchFilters}</p>
                          <p className="mt-1 hopon-body-sm text-white/50">Try clearing the date or widening From / To.</p>
                        </div>
                      ) : (
                        <ActiveRidesGrid
                          rides={filtered}
                          cheapestId={cheapestId}
                          fastestId={fastestId}
                          popularId={popularId}
                        />
                      )}
                    </div>
                    <div className="flex w-1/2 min-h-0 min-w-0 shrink-0 flex-col">
                      {!completedReady ? (
                        <div className="w-full min-w-0">
                          <div className="w-full">
                            <div className="mt-4 grid w-full grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                              {Array.from({ length: 6 }).map((_, i) => (
                                <Skeleton
                                  key={i}
                                  className="min-h-[200px] h-full min-w-0 rounded-xl border border-white/10 bg-[#0f0f0f]"
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <CompletedRidesSection rides={filteredCompleted} embedded />
                      )}
                    </div>
                  </div>
                </div>
                </div>
              </section>
            </div>
            </div>
          </div>

          <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-[320px]">
            <Link
              to="/offer"
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#f97316] px-4 py-3 text-[13px] font-bold text-white shadow-[0_1px_2px_rgba(0,0,0,0.35)] transition-all duration-200 ease-out hover:-translate-y-px hover:bg-[#ea6c0a]"
            >
              + Offer a Ride
            </Link>

            <div className={cn("px-5 py-4", cardSurface)}>
              <h2 className="mb-2 text-[14px] font-semibold leading-snug text-white">💡 Suggestions</h2>
              <ul className="space-y-1.5 text-[12px] leading-relaxed text-white/50">
                <li>Sort by Price ↑ to spot deals quickly.</li>
                <li>Add a date filter for same-day campus runs.</li>
                <li>Tags reflect the current filtered list.</li>
                <li>
                  Driving?{" "}
                  <Link
                    to="/driver/requests"
                    className="font-semibold text-orange-500 underline-offset-2 hover:underline"
                  >
                    Review booking requests
                  </Link>
                </li>
              </ul>
            </div>

            <div className={cn("p-5", cardSurface)}>
              <h2 className="mb-3 text-[14px] font-semibold leading-snug text-orange-500">⚡ Quick stats</h2>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-white/[0.05] px-3.5 py-3.5">
                  <p className="text-[11px] font-medium uppercase tracking-[0.05em] text-white/40">Listings</p>
                  <p className="mt-1 text-2xl font-extrabold tabular-nums leading-none text-white">{stats.count}</p>
                </div>
                <div className="rounded-xl bg-white/[0.05] px-3.5 py-3.5">
                  <p className="text-[11px] font-medium uppercase tracking-[0.05em] text-white/40">Avg price</p>
                  <p className="mt-1 text-2xl font-extrabold tabular-nums leading-none text-white">₹{stats.avgPrice || "—"}</p>
                </div>
              </div>
            </div>

            <div className={cn("p-5", cardSurface)}>
              <h2 className="text-[14px] font-semibold leading-snug text-orange-500">🔥 Campus hot routes</h2>
              <p className="mb-3 mt-1 text-[12px] leading-snug text-white/50">
                Ranked by active listings — tap a row to fill From / To.
              </p>
              <ul className="space-y-0">
                {popularRoutes.length === 0 ? (
                  <li className="rounded-xl border border-dashed border-white/[0.08] px-3 py-3 text-[11px] text-white/45">
                    No route data yet.
                  </li>
                ) : (
                  popularRoutes.map((r, index) => {
                    const rowKey = `${r.from.trim().toLowerCase()}→${r.to.trim().toLowerCase()}`;
                    const isActive = activeTrendingKey === rowKey;
                    const primary =
                      r.todayCount > 0
                        ? `${r.todayCount} ride${r.todayCount === 1 ? "" : "s"} today`
                        : `${r.n} listing${r.n === 1 ? "" : "s"}`;
                    const secondary =
                      index === 0
                        ? r.todayCount > 0
                          ? "Trending"
                          : "Top corridor"
                        : r.todayCount > 0
                          ? `${r.n} total`
                          : `No. ${index + 1}`;
                    return (
                      <li
                        key={`${r.from}-${r.to}`}
                        className="flex items-center justify-between gap-2 border-b border-white/[0.08] py-2.5 last:border-0"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-medium text-white">
                            {r.from} → {r.to}
                          </p>
                          <p className="mt-0.5 text-[11px] text-white/40">{primary} · {secondary}</p>
                        </div>
                        <button
                          type="button"
                          title="Apply route"
                          onClick={() => applyRoutePair(r.from, r.to)}
                          className={cn(
                            "shrink-0 border-0 bg-transparent text-[10px] font-semibold uppercase tracking-wide text-white/40 transition hover:text-white/70",
                            isActive && "text-white/80",
                          )}
                        >
                          {isActive ? "Active" : "Apply"}
                        </button>
                      </li>
                    );
                  })
                )}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
