import { Car } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabaseClient";
import { cancelRide, subscribeDriverRides } from "@/services/firestore/rides";
import type { Ride } from "@/types";
import { getFirebaseMessage, pusherBroadcast } from "@/utils/errors";
import { useUserProfile } from "@/context/UserProfileContext";
import { UX_MSG } from "@/constants/uxMessages";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { RideCard } from "@/components/dashboard/RideCard";

async function getAccessToken(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

export default function DriverDashboard() {
  const { user } = useAuth();
  const { displayNameShort, avatarLetter } = useUserProfile();
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    const unsub = subscribeDriverRides(user.id, (list) => {
      setRides(list);
      setLoading(false);
    });
    return () => unsub();
  }, [user?.id]);

  const activeRides = useMemo(() => rides.filter((r) => r.status === "active" || r.status === "full"), [rides]);
  const completedRides = useMemo(() => rides.filter((r) => r.status === "completed"), [rides]);
  const cancelledRides = useMemo(() => rides.filter((r) => r.status === "cancelled"), [rides]);

  async function cancelRideAction(rideId: string) {
    if (!user) return;
    if (!confirm("Cancel this ride?")) return;
    try {
      await cancelRide(rideId, user.id);
      try {
        await pusherBroadcast(getAccessToken, {
          channel: "public-rides",
          event: "ride-status-changed",
          data: { rideId, status: "cancelled" },
        });
        await pusherBroadcast(getAccessToken, {
          channel: `ride-${rideId}`,
          event: "ride-status-changed",
          data: { rideId, status: "cancelled" },
        });
      } catch {
        /* optional */
      }
      setRides((prev) => prev.map((r) => (r.id === rideId ? { ...r, status: "cancelled" } : r)));
      toast.success("Ride cancelled.");
    } catch (e) {
      toast.error(getFirebaseMessage(e));
    }
  }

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
          ctaLabel="New Ride"
          quickStats={[
            { label: "Active rides", value: String(activeRides.length) },
            { label: "Done rides", value: String(completedRides.length) },
          ]}
        />

        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/[0.08] backdrop-blur"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-extrabold text-white">My Rides</h2>
              <p className="mt-1 text-xs text-[rgba(255,255,255,0.55)]">Cancel instantly when needed.</p>
            </div>
          </div>

          <div className="mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-0.5">
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-28 rounded-2xl bg-white/[0.03]" />
                ))}
              </div>
            ) : rides.length === 0 ? (
              <EmptyState
                icon={<Car className="h-6 w-6 text-brand-400" />}
                title={UX_MSG.noDriverRidesYet}
                description="Post a ride to start matching with students on campus."
                action={{ type: "link", href: "/offer", label: "Post your first ride" }}
              />
            ) : (
              <div className="space-y-4">
                {activeRides.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold tracking-[0.14em] text-[rgba(255,255,255,0.55)]">ACTIVE</p>
                    <div className="space-y-2">
                      {activeRides.map((ride, index) => (
                        <RideCard
                          key={ride.id}
                          ride={ride}
                          showCancel
                          onCancel={() => void cancelRideAction(ride.id)}
                          index={index}
                        />
                      ))}
                    </div>
                  </div>
                ) : null}

                {completedRides.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold tracking-[0.14em] text-[rgba(255,255,255,0.55)]">DONE</p>
                    <div className="space-y-2">
                      {completedRides.map((ride, index) => (
                        <RideCard key={ride.id} ride={ride} index={index + 6} />
                      ))}
                    </div>
                  </div>
                ) : null}

                {cancelledRides.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold tracking-[0.14em] text-[rgba(255,255,255,0.55)]">CANCELLED</p>
                    <div className="space-y-2">
                      {cancelledRides.map((ride, index) => (
                        <RideCard key={ride.id} ride={ride} index={index + 12} />
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </motion.section>
      </motion.div>
    </div>
  );
}
