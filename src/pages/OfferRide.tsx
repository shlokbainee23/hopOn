import {
  ArrowRight,
  Bike,
  Car,
  Clock,
  IndianRupee,
  MapPin,
  Navigation,
  Plus,
  Sparkles,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { useUserProfile } from "@/context/UserProfileContext";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RouteLocationInput } from "@/components/routes/RouteLocationInput";
import { useRecentRoutes } from "@/hooks/useRecentRoutes";
import { getAccessToken } from "@/lib/supabase";
import { UX_MSG } from "@/constants/uxMessages";
import { createRide } from "@/services/firestore/rides";
import { pusherBroadcast } from "@/utils/errors";
import { cn } from "@/utils/cn";

type TabId = "setup" | "vehicle";

const TAB_ORDER: Record<TabId, number> = { setup: 0, vehicle: 1 };

const TAB_TRANSITION = { duration: 0.3, ease: [0.4, 0, 0.2, 1] as const };

const tabVariants = {
  enter: (dir: number) => {
    const d = dir ?? 0;
    return { x: d > 0 ? 36 : d < 0 ? -36 : 0, opacity: d === 0 ? 1 : 0 };
  },
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => {
    const d = dir ?? 0;
    return { x: d > 0 ? -36 : d < 0 ? 36 : 0, opacity: 0 };
  },
};

function formatWhen(dateStr: string, timeStr: string): string {
  if (!dateStr || !timeStr) return "Pick date & time";
  const d = new Date(`${dateStr}T${timeStr}`);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function OfferRidePage() {
  const { user } = useAuth();
  const { rawName, displayNameShort } = useUserProfile();
  const { recentRoutes, rememberPair } = useRecentRoutes();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<TabId>("setup");
  const [tabDir, setTabDir] = useState(0);

  function goTab(next: TabId) {
    if (next === tab) return;
    setTabDir(TAB_ORDER[next] - TAB_ORDER[tab]);
    setTab(next);
  }

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  function applyRoutePair(f: string, t: string) {
    setFrom(f);
    setTo(t);
    rememberPair(f, t);
  }
  const [pickupPoints, setPickupPoints] = useState<string[]>([]);
  const [newPoint, setNewPoint] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [vehicleType, setVehicleType] = useState<"car" | "bike">("car");
  const [seats, setSeats] = useState(3);
  const [price, setPrice] = useState(30);
  const [isAC, setIsAC] = useState(false);
  const [vehicleName, setVehicleName] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [notes, setNotes] = useState("");

  const whenLabel = useMemo(() => formatWhen(date, time), [date, time]);
  const VIcon = vehicleType === "bike" ? Bike : Car;
  const driverLabel = displayNameShort || "You";

  function addPickup() {
    const t = newPoint.trim();
    if (!t) return;
    setPickupPoints((p) => [...p, t]);
    setNewPoint("");
  }

  async function handleSubmit() {
    if (!user) return;
    if (!from.trim() || !to.trim()) {
      toast.error("From and to are required.");
      return;
    }
    if (!date || !time) {
      toast.error("Date and time are required.");
      return;
    }
    const departureTime = new Date(`${date}T${time}`).toISOString();
    const dep = new Date(departureTime);
    if (Number.isNaN(dep.getTime()) || dep.getTime() <= Date.now()) {
      toast.error("Departure must be a valid future date and time.");
      return;
    }
    if (!vehicleNumber.trim()) {
      toast.error("Vehicle number is required.");
      return;
    }
    if (price < 0 || Number.isNaN(price)) {
      toast.error("Enter a valid price per seat.");
      return;
    }
    if (seats < 1 || seats > 8) {
      toast.error("Seats must be between 1 and 8.");
      return;
    }

    setLoading(true);
    try {
      const driverName = rawName.trim();
      if (!driverName) {
        toast.error("Please set your name before posting a ride.");
        setLoading(false);
        return;
      }
      const id = await createRide({
        from: from.trim(),
        to: to.trim(),
        departureTime,
        seats,
        price,
        vehicle: vehicleType,
        vehicleType,
        vehicleName: vehicleName.trim(),
        vehicleModel: vehicleModel.trim(),
        vehicleNumber: vehicleNumber.trim(),
        isAC,
        notes: notes.trim(),
        driverId: user.id,
        driverName,
      });
      try {
        await pusherBroadcast(() => getAccessToken(), {
          channel: "public-rides",
          event: "new-ride",
          data: { rideId: id, from: from.trim(), to: to.trim() },
        });
      } catch (e) {
        console.error("Pusher broadcast:", e);
      }
      rememberPair(from.trim(), to.trim());
      toast.success(UX_MSG.ridePostedSuccess);
      navigate("/driver");
    } catch (e) {
      console.error(e);
      toast.error(UX_MSG.genericError);
    } finally {
      setLoading(false);
    }
  }

  const field = cn(
    "mt-1 h-9 min-h-9 text-xs",
    "transition-all duration-200",
    "border-white/12 bg-zinc-950/60 hover:border-white/25 hover:bg-zinc-950/80",
    "focus-visible:border-brand-500/55 focus-visible:shadow-[0_0_28px_-10px_rgba(255,122,26,0.55)] focus-visible:ring-brand-500/45",
  );

  const fieldRoute = cn(
    "mt-1 h-9 min-h-9 text-xs font-medium",
    "transition-[border-color] duration-200",
    "border-white/12 bg-zinc-950/90 hover:border-white/25",
    "focus-visible:!ring-0 focus-visible:!shadow-none",
  );

  const sel = cn(
    "hopon-select mt-1 h-9 min-h-0 py-0 text-xs",
    "border-white/12 bg-zinc-950/60 transition-all duration-200",
    "hover:border-white/25 focus-visible:border-brand-500/50 focus-visible:shadow-[0_0_24px_-10px_rgba(255,122,26,0.45)]",
  );

  const ta = cn(
    "hopon-textarea mt-1 min-h-[88px] flex-1 resize-none py-2.5 text-xs leading-relaxed",
    "border-white/12 bg-zinc-950/60 transition-all duration-200",
    "hover:border-white/22 focus-visible:border-brand-500/50 focus-visible:shadow-[0_0_24px_-10px_rgba(255,122,26,0.4)]",
  );

  const tabs: { id: TabId; label: string; short: string; Icon: typeof Clock }[] = [
    { id: "setup", label: "Ride Setup", short: "Setup", Icon: MapPin },
    { id: "vehicle", label: "Vehicle & Details", short: "Vehicle", Icon: Car },
  ];

  return (
    <div className="mx-auto flex h-full min-h-0 w-full flex-1 flex-col gap-3 overflow-hidden">
      {/* Header */}
      <div className="relative shrink-0 overflow-hidden rounded-2xl border border-white/10 shadow-[0_0_40px_-12px_rgba(255,122,26,0.35)]">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-600/35 via-brand-500/12 to-zinc-950/80" />
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-400/20 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-3 px-4 py-3 md:px-5">
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white shadow-inner ring-1 ring-white/15">
                <Navigation className="h-4 w-4" />
              </span>
              <p className="hopon-body-sm text-white/75 md:text-[15px]">
                Two steps — ride setup, then vehicle & notes. Preview updates live.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/25 px-3 py-1.5 text-xs font-semibold text-white shadow-inner backdrop-blur-sm">
              <IndianRupee className="h-3.5 w-3.5 text-brand-300" />
              <span>{price}</span>
              <span className="text-white/60">/ seat</span>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/25 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
              <Users className="h-3.5 w-3.5 text-emerald-300/90" />
              <span>{seats}</span>
              <span className="text-white/60">seats</span>
            </div>
            {isAC && (
              <span className="rounded-full border border-sky-500/30 bg-sky-500/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-sky-200">
                AC
              </span>
            )}
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-zinc-200 transition hover:border-white/25 hover:bg-white/10 hover:text-white"
            >
              Back
            </button>
          </div>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-hidden lg:grid-cols-[1fr_minmax(260px,300px)] lg:items-stretch lg:gap-5">
        {/* LEFT: tabs + content + footer */}
        <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-white/10 bg-white/[0.05] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] backdrop-blur-sm">
          <div className="shrink-0 border-b border-white/[0.06] bg-black/15 p-3">
            <div
              className="flex gap-1.5"
              role="tablist"
              aria-label="Offer ride steps"
            >
              {tabs.map(({ id, label, short, Icon }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls={`offer-tab-${id}`}
                    id={`offer-tab-trigger-${id}`}
                    onClick={() => goTab(id)}
                    className={cn(
                      "flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-left transition-all duration-200 sm:px-3",
                      active
                        ? "bg-gradient-to-b from-brand-500/35 to-brand-600/20 text-white ring-2 ring-brand-500/55 shadow-[0_0_24px_-8px_rgba(255,122,26,0.55)]"
                        : "bg-zinc-950/40 text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200",
                    )}
                  >
                    <Icon className={cn("h-3.5 w-3.5 shrink-0", active ? "text-brand-200" : "text-zinc-500")} />
                    <span className="hidden truncate text-[11px] font-semibold sm:inline md:text-xs">{label}</span>
                    <span className="truncate text-[10px] font-semibold sm:hidden">{short}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden px-4 pt-3">
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-24 bg-gradient-to-t from-zinc-950 via-zinc-950/70 to-transparent"
              aria-hidden
            />
            <div className="relative z-0 flex min-h-0 flex-1 flex-col overflow-hidden pb-2">
              <AnimatePresence mode="wait" initial={false} custom={tabDir}>
                <motion.div
                  key={tab}
                  id={`offer-tab-${tab}`}
                  role="tabpanel"
                  aria-labelledby={`offer-tab-trigger-${tab}`}
                  custom={tabDir}
                  variants={tabVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={TAB_TRANSITION}
                  className="flex h-full min-h-0 flex-1 flex-col overflow-hidden"
                >
                  {tab === "setup" && (
                    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overflow-x-hidden py-0.5">
                      <div className="grid shrink-0 grid-cols-2 gap-3 sm:gap-4">
                        <div>
                          <Label>From *</Label>
                          <RouteLocationInput
                            mode="from"
                            value={from}
                            onChange={setFrom}
                            recentRoutes={recentRoutes}
                            onApplyPair={applyRoutePair}
                            placeholder="e.g. Miyapur"
                            inputClassName={fieldRoute}
                          />
                        </div>
                        <div>
                          <Label>To *</Label>
                          <RouteLocationInput
                            mode="to"
                            value={to}
                            onChange={setTo}
                            peerFromValue={from}
                            recentRoutes={recentRoutes}
                            onApplyPair={applyRoutePair}
                            placeholder="e.g. VNR VJIET"
                            inputClassName={fieldRoute}
                          />
                        </div>
                        <div>
                          <Label>Date *</Label>
                          <Input className={field} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                        </div>
                        <div>
                          <Label>Time *</Label>
                          <Input className={field} type="time" value={time} onChange={(e) => setTime(e.target.value)} />
                        </div>
                      </div>

                      <div className="relative overflow-hidden rounded-xl border border-brand-500/20 bg-gradient-to-br from-brand-500/10 via-zinc-950/80 to-zinc-950 p-3 shadow-[0_0_32px_-12px_rgba(255,122,26,0.35)]">
                        <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-brand-400/25 blur-2xl" />
                        <div className="pointer-events-none absolute bottom-0 left-0 h-16 w-32 bg-gradient-to-t from-zinc-950/90 to-transparent" />
                        <div className="relative">
                          <div className="mb-2 flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-brand-400" />
                            <span className="hopon-label text-brand-300/95">Route preview</span>
                          </div>
                          <div className="flex items-center gap-2 hopon-card-title !font-semibold">
                            <span className="min-w-0 flex-1 truncate">{from.trim() || "Origin"}</span>
                            <ArrowRight className="h-4 w-4 shrink-0 text-brand-500" />
                            <span className="min-w-0 flex-1 truncate text-right">{to.trim() || "Destination"}</span>
                          </div>
                          <p className="hopon-body-sm mt-2 !text-[12px]">
                            <span className="hopon-text-muted">Departure:</span> {whenLabel}
                          </p>
                        </div>
                      </div>

                      <div className="min-h-0 shrink-0">
                        <Label>Pickup points</Label>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <Input
                            className={cn(field, "min-w-[120px] flex-1")}
                            placeholder="Add a stop — Enter"
                            value={newPoint}
                            onChange={(e) => setNewPoint(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addPickup())}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-9 shrink-0 gap-1 border-white/15 bg-white/[0.06] px-3 text-xs transition hover:border-brand-500/35 hover:bg-brand-500/10"
                            onClick={addPickup}
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Add
                          </Button>
                        </div>
                        {pickupPoints.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {pickupPoints.map((p) => (
                              <span
                                key={p}
                                className="inline-flex max-w-full truncate rounded-full border border-brand-500/25 bg-brand-500/15 px-2.5 py-0.5 text-[10px] font-medium text-brand-100/95"
                              >
                                {p}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {tab === "vehicle" && (
                    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden py-0.5">
                      <div className="grid shrink-0 grid-cols-2 gap-3 lg:grid-cols-4">
                        <div>
                          <Label>Type</Label>
                          <select
                            className={sel}
                            value={vehicleType}
                            onChange={(e) => setVehicleType(e.target.value as "car" | "bike")}
                          >
                            <option value="car">Car</option>
                            <option value="bike">Bike</option>
                          </select>
                        </div>
                        <div>
                          <Label>Seats</Label>
                          <select className={sel} value={seats} onChange={(e) => setSeats(Number(e.target.value))}>
                            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                              <option key={n} value={n}>
                                {n}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <Label>Price / seat ₹ *</Label>
                          <Input className={field} type="number" min={0} value={price} onChange={(e) => setPrice(Number(e.target.value))} />
                        </div>
                        <div>
                          <Label>AC</Label>
                          <select
                            className={sel}
                            value={isAC ? "ac" : "non"}
                            onChange={(e) => setIsAC(e.target.value === "ac")}
                          >
                            <option value="non">Non-AC</option>
                            <option value="ac">AC</option>
                          </select>
                        </div>
                        <div className="col-span-2 lg:col-span-2">
                          <Label>Vehicle name</Label>
                          <Input className={field} placeholder="Honda City" value={vehicleName} onChange={(e) => setVehicleName(e.target.value)} />
                        </div>
                        <div className="col-span-2 lg:col-span-2">
                          <Label>Model / year</Label>
                          <Input className={field} placeholder="2022" value={vehicleModel} onChange={(e) => setVehicleModel(e.target.value)} />
                        </div>
                        <div className="col-span-2 lg:col-span-4">
                          <Label>Vehicle number *</Label>
                          <Input className={field} placeholder="TS09EC1234" value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value)} />
                        </div>
                      </div>

                      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-white/[0.07] bg-zinc-950/40 p-1">
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 rounded-b-xl bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent" />
                        <div className="relative flex min-h-0 flex-1 flex-col px-2 pb-1 pt-1">
                          <Label className="shrink-0">Notes</Label>
                          <textarea
                            className={ta}
                            placeholder="Instructions, meeting point, luggage…"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <footer className="relative z-[2] shrink-0 border-t border-white/10 bg-gradient-to-b from-zinc-950/40 to-zinc-950/90 px-4 pb-4 pt-3">
            <p className="hopon-body-sm mb-3 !text-[12px] hopon-text-muted">
              Ride setup first, then vehicle & notes — everything stays on this page until you publish.
            </p>
            <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-end">
              <Button
                type="button"
                size="lg"
                className="h-11 w-full min-w-[200px] rounded-full bg-gradient-to-r from-brand-500 to-brand-600 text-white shadow-[0_8px_32px_-8px_rgba(255,122,26,0.65)] transition-[transform,box-shadow] duration-200 hover:scale-[1.03] hover:from-brand-400 hover:to-brand-500 hover:shadow-[0_12px_40px_-8px_rgba(255,122,26,0.75)] active:scale-[0.98] sm:w-auto"
                disabled={loading}
                onClick={() => void handleSubmit()}
              >
                {loading ? "Publishing…" : "🚀 Publish ride"}
              </Button>
            </div>
          </footer>
        </div>

        {/* RIGHT: preview */}
        <aside className="hidden h-full min-h-0 overflow-hidden lg:flex lg:flex-col">
          <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden rounded-xl border border-white/10 bg-white/[0.05] p-4 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05),0_0_32px_-12px_rgba(255,122,26,0.2)]">
            <div className="pointer-events-none absolute right-0 top-0 h-24 w-24 rounded-full bg-brand-500/15 blur-2xl" />
            <div className="relative">
              <div className="mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-brand-400" />
                <h3 className="hopon-section-title !text-[17px] md:!text-[20px] text-brand-200">Ride preview</h3>
              </div>

              <div className="mb-4 rounded-lg border border-white/[0.08] bg-zinc-950/50 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300 ring-1 ring-brand-500/25">
                      <VIcon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold capitalize text-white">{vehicleType}</p>
                      <p className="truncate text-[10px] text-zinc-500">
                        {[vehicleName, vehicleModel].filter(Boolean).join(" · ") || "Vehicle details"}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="hopon-value !text-lg">₹{price}</p>
                    <p className="hopon-label !text-[10px]">per seat</p>
                  </div>
                </div>

                <div className="relative mt-3 border-l border-dashed border-white/10 pl-3">
                  <div className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-brand-500 shadow-[0_0_10px_rgba(255,122,26,0.6)]" />
                  <p className="text-[11px] font-medium leading-snug text-zinc-100">{from.trim() || "Origin"}</p>
                  <div className="my-1.5 ml-0.5 h-3 w-px bg-gradient-to-b from-brand-500/50 to-transparent" />
                  <div className="absolute -left-[5px] bottom-1 h-2 w-2 rounded-full border-2 border-brand-400 bg-zinc-900" />
                  <p className="text-[11px] font-medium leading-snug text-zinc-100">{to.trim() || "Destination"}</p>
                </div>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 border-t border-white/[0.06] pt-3 text-[10px] text-zinc-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-zinc-500" />
                    {whenLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400/90">
                    <Users className="h-3.5 w-3.5" />
                    {seats} seats
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase",
                      isAC ? "bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/30" : "bg-zinc-800/80 text-zinc-400",
                    )}
                  >
                    {isAC ? "AC" : "Non-AC"}
                  </span>
                </div>
              </div>

              <div className="space-y-2 rounded-lg border border-white/[0.06] bg-black/20 px-3 py-2.5">
                <p className="hopon-label">Route summary</p>
                <div className="flex items-center gap-2 hopon-card-title !font-semibold">
                  <span className="min-w-0 flex-1 truncate">{from.trim() || "—"}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-brand-500" />
                  <span className="min-w-0 flex-1 truncate text-right">{to.trim() || "—"}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 border-t border-white/[0.06] pt-2">
                  <div className="flex items-center gap-2">
                    <IndianRupee className="h-3.5 w-3.5 text-brand-400" />
                    <div>
                      <p className="hopon-label !text-[9px]">Price</p>
                      <p className="hopon-value !text-sm">₹{price}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-3.5 w-3.5 text-emerald-400/80" />
                    <div>
                      <p className="hopon-label !text-[9px]">Seats</p>
                      <p className="hopon-value !text-sm text-emerald-300">{seats}</p>
                    </div>
                  </div>
                </div>
              </div>

              <p className="hopon-body-sm mt-3 text-center !text-[12px] hopon-text-muted">
                Driver: <span className="font-medium text-[rgba(255,255,255,0.8)]">{driverLabel}</span>
              </p>
            </div>
          </div>
        </aside>

        {/* Mobile: preview below */}
        <div className="rounded-xl border border-white/10 bg-white/[0.05] p-4 lg:hidden">
          <div className="mb-2 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-brand-400" />
            <h3 className="hopon-section-title !text-base text-brand-200">Ride preview</h3>
          </div>
          <p className="hopon-body-sm !text-[12px] hopon-text-muted">
            {from.trim() ? `${from.slice(0, 24)}${from.length > 24 ? "…" : ""}` : "—"} → {to.trim() ? `${to.slice(0, 24)}${to.length > 24 ? "…" : ""}` : "—"} · ₹{price} · {seats} seats
          </p>
        </div>
      </div>
    </div>
  );
}
