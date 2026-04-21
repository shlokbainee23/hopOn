import { Car, TrendingUp, Users, Wallet } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useUserProfile } from "@/context/UserProfileContext";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { subscribePassengerBookings } from "@/services/firestore/bookings";
import { subscribeDriverRides } from "@/services/firestore/rides";
import type { Booking, Ride } from "@/types";
import { UX_MSG } from "@/constants/uxMessages";
import { getFirebaseMessage } from "@/utils/errors";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { StatCard } from "@/components/dashboard/StatCard";
import { RideCard } from "@/components/dashboard/RideCard";
import { EmptyState } from "@/components/dashboard/EmptyState";
export default function DashboardPage() {
  const { user } = useAuth();
  const { displayNameShort, avatarLetter } = useUserProfile();
  const [myRides, setMyRides] = useState<Ride[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    const u1 = subscribeDriverRides(
      user.id,
      (r) => {
        setMyRides(r);
        setLoading(false);
      },
      (e) => {
        setLoading(false);
        toast.error(getFirebaseMessage(e));
      },
    );
    const u2 = subscribePassengerBookings(
      user.id,
      (b) => {
        setBookings(b);
        setLoading(false);
      },
      (e) => {
        setLoading(false);
        toast.error(getFirebaseMessage(e));
      },
    );
    return () => {
      u1();
      u2();
    };
  }, [user?.id]);

  const activeDriverRides = useMemo(
    () => myRides.filter((r) => r.status === "active" || r.status === "full"),
    [myRides],
  );
  const completedDriverRides = useMemo(() => myRides.filter((r) => r.status === "completed"), [myRides]);
  const cancelledDriverRides = useMemo(() => myRides.filter((r) => r.status === "cancelled"), [myRides]);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col gap-3 overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_0%,rgba(249,115,22,0.10),transparent_55%),radial-gradient(ellipse_40%_30%_at_10%_90%,rgba(255,122,47,0.06),transparent_60%)]"
      />

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="relative flex min-h-0 flex-1 flex-col gap-3 overflow-hidden"
      >
        <DashboardHeader
          avatarLetter={avatarLetter}
          displayNameShort={displayNameShort}
          subtitle={user?.email}
          offerHref="/offer"
          quickStats={[
            { label: "Active rides", value: String(activeDriverRides.length) },
            {
              label: "Confirmed bookings",
              value: String(bookings.filter((b) => b.status === "confirmed").length),
            },
          ]}
        />

        <motion.div
          variants={{
            hidden: { opacity: 0 },
            show: { opacity: 1, transition: { staggerChildren: 0.08 } },
          }}
          initial="hidden"
          animate="show"
          className="grid shrink-0 grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4"
        >
          <StatCard
            label="Rides Given"
            value={activeDriverRides.length}
            icon={Car}
            accentClassName="text-brand-400"
            trend={{ direction: activeDriverRides.length > 0 ? "up" : "down", percent: activeDriverRides.length > 0 ? 12 : 4 }}
          />
          <StatCard
            label="Rides Taken"
            value={bookings.filter((b) => b.status === "confirmed").length}
            icon={Users}
            accentClassName="text-sky-400"
            trend={{
              direction: bookings.some((b) => b.status === "confirmed") ? "up" : "down",
              percent: bookings.some((b) => b.status === "confirmed") ? 7 : 3,
            }}
          />
          <StatCard
            label="Balance"
            value="₹0"
            icon={Wallet}
            accentClassName="text-emerald-400"
            trend={{ direction: "up", percent: 0 }}
          />
          <StatCard
            label="Total Earned"
            value="₹0"
            icon={TrendingUp}
            accentClassName="text-violet-400"
            trend={{ direction: "up", percent: 4 }}
          />
        </motion.div>

        <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-2">
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="relative flex min-h-0 flex-col overflow-hidden rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/[0.08] backdrop-blur"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-extrabold text-white">My Rides (Driver)</h2>
                <p className="mt-1 text-xs text-[rgba(255,255,255,0.55)]">A timeline built for quick decisions.</p>
              </div>
              <Link to="/offer" className="shrink-0 text-xs font-semibold text-brand-400 transition hover:text-brand-300">
                View all →
              </Link>
            </div>

            <div className="mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-0.5">
              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-28 rounded-2xl bg-white/[0.03]" />
                  ))}
                </div>
              ) : myRides.length === 0 ? (
                <EmptyState
                  icon={<Car className="h-6 w-6 text-brand-400" />}
                  title={UX_MSG.noDriverRidesYet}
                  description="Post your first ride and start matching with campus riders."
                  action={{ type: "link", href: "/offer", label: "Offer a Ride" }}
                />
              ) : (
                <div className="space-y-4">
                  {activeDriverRides.length > 0 ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="hoponGreen"
                          className="border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                        >
                          ACTIVE
                        </Badge>
                        <p className="text-xs font-semibold text-[rgba(255,255,255,0.6)]">Happening now</p>
                      </div>
                      <div className="space-y-2">
                        {activeDriverRides.map((r, index) => (
                          <RideCard key={r.id} ride={r} index={index} />
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {completedDriverRides.length > 0 ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="muted"
                          className="border-violet-500/35 bg-violet-500/10 text-violet-300"
                        >
                          DONE
                        </Badge>
                        <p className="text-xs font-semibold text-[rgba(255,255,255,0.6)]">Completed matches</p>
                      </div>
                      <div className="space-y-2">
                        {completedDriverRides.map((r, index) => (
                          <RideCard key={r.id} ride={r} index={index + 6} />
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {cancelledDriverRides.length > 0 ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="muted" className="border-red-500/35 bg-red-500/10 text-red-300">
                          CANCELLED
                        </Badge>
                        <p className="text-xs font-semibold text-[rgba(255,255,255,0.6)]">Not completed</p>
                      </div>
                      <div className="space-y-2">
                        {cancelledDriverRides.map((r, index) => (
                          <RideCard key={r.id} ride={r} index={index + 12} />
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: "easeOut", delay: 0.04 }}
            className="relative flex min-h-0 flex-col overflow-hidden rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/[0.08] backdrop-blur"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-extrabold text-white">My Bookings (Passenger)</h2>
                <p className="mt-1 text-xs text-[rgba(255,255,255,0.55)]">Your confirmed rides in one place.</p>
              </div>
              <Link to="/find" className="shrink-0 text-xs font-semibold text-brand-400 transition hover:text-brand-300">
                Find rides →
              </Link>
            </div>

            <div className="mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-0.5">
              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-20 rounded-2xl bg-white/[0.03]" />
                  ))}
                </div>
              ) : bookings.length === 0 ? (
                <EmptyState
                  icon={<Users className="h-6 w-6 text-brand-400" />}
                  title={UX_MSG.noBookingsYet}
                  description="Browse nearby campus rides and book in seconds."
                  action={{ type: "link", href: "/find", label: "Browse Rides" }}
                />
              ) : (
                <div className="space-y-2">
                  {bookings.map((b, index) => {
                    const routeFrom = b.ride?.from ?? "—";
                    const routeTo = b.ride?.to ?? "—";
                    const created = b.createdAt ? new Date(b.createdAt) : null;
                    const timeText =
                      created && !Number.isNaN(created.getTime())
                        ? created.toLocaleString(undefined, { hour: "2-digit", minute: "2-digit" })
                        : null;

                    return (
                      <motion.div
                        key={b.id}
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.22, delay: Math.min(0.22, index * 0.05) }}
                        whileHover={{ y: -2 }}
                        className="relative overflow-hidden rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/[0.08] backdrop-blur"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="truncate font-bold text-white">{routeFrom}</span>
                              <span className="text-[rgba(255,255,255,0.45)]">→</span>
                              <span className="truncate font-bold text-white">{routeTo}</span>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {timeText ? (
                                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] font-semibold text-[rgba(255,255,255,0.7)]">
                                  {timeText}
                                </span>
                              ) : null}
                              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] font-semibold text-[rgba(255,255,255,0.7)]">
                                {b.seats} seats
                              </span>
                            </div>
                          </div>

                          <div className="shrink-0">
                            <div
                              className={`rounded-full border px-3 py-1 text-[11px] font-extrabold tracking-wide ${
                                b.status === "confirmed"
                                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                                  : b.status === "pending"
                                    ? "border-yellow-500/40 bg-yellow-500/10 text-yellow-300"
                                    : "border-white/15 bg-white/[0.04] text-[rgba(255,255,255,0.75)]"
                              }`}
                            >
                              {b.status.toUpperCase()}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.section>
        </div>
      </motion.div>
    </div>
  );
}
