import { ArrowRight, Clock } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { getAccessToken } from "@/lib/supabase";
import { cancelBookingByPassenger, subscribePassengerBookings } from "@/services/firestore/bookings";
import { getRide } from "@/services/firestore/rides";
import { useRideStore } from "@/store/useRideStore";
import type { Booking, FirestoreBookingStatus } from "@/types";
import { getFirebaseMessage, pusherBroadcast } from "@/utils/errors";
import { UX_MSG } from "@/constants/uxMessages";
import { formatNameShort } from "@/utils/nameFormat";

function StatusBadge({ status }: { status: FirestoreBookingStatus }) {
  const styles: Record<FirestoreBookingStatus, string> = {
    pending: "bg-amber-500/15 text-amber-200 ring-1 ring-amber-500/35",
    confirmed: "bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-500/35",
    rejected: "bg-red-500/15 text-red-200 ring-1 ring-red-500/35",
    cancelled: "bg-zinc-500/15 text-zinc-300 ring-1 ring-zinc-500/30",
  };
  const labels: Record<FirestoreBookingStatus, string> = {
    pending: "Pending",
    confirmed: "Confirmed ✓",
    rejected: "Rejected",
    cancelled: "Cancelled",
  };
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

export default function MyBookingsPage() {
  const { user } = useAuth();
  const { bookings, setBookings } = useRideStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = subscribePassengerBookings(
      user.id,
      (rows: Booking[]) => {
        setBookings(rows);
        setLoading(false);
      },
      (e) => {
        setLoading(false);
        console.error("Firestore error:", e);
        toast.error(UX_MSG.genericError);
      },
    );
    return () => unsub();
  }, [user?.id, setBookings]);

  async function handleCancel(bookingId: string, rideId: string) {
    if (!user) return;
    if (!confirm("Cancel this booking?")) return;
    try {
      await cancelBookingByPassenger(bookingId, user.id);
      try {
        const r = await getRide(rideId);
        if (r) {
          await pusherBroadcast(() => getAccessToken(), {
            channel: "public-rides",
            event: "seat-updated",
            data: { rideId, seatsLeft: r.seatsLeft },
          });
          await pusherBroadcast(() => getAccessToken(), {
            channel: `ride-${rideId}`,
            event: "seat-updated",
            data: { rideId, seatsLeft: r.seatsLeft },
          });
        }
      } catch (e) {
        console.error("Pusher broadcast:", e);
        toast.error("Booking cancelled, but live updates may be delayed.");
      }
      toast.success("Booking cancelled.");
    } catch (e) {
      toast.error(getFirebaseMessage(e));
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 py-2">
      <p className="hopon-body-sm hopon-text-muted">Your confirmed and pending trips</p>

      {bookings.length === 0 ? (
        <div className="hopon-glass rounded-3xl p-10 text-center text-zinc-400">
          {UX_MSG.noBookingsYet}.
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="flex flex-col gap-4 rounded-3xl border border-white/[0.08] bg-zinc-900/50 p-5 shadow-glass backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-2 font-medium text-white">
                  <span>{b.ride?.from ?? "—"}</span>
                  <ArrowRight size={14} className="shrink-0 text-brand-500" />
                  <span>{b.ride?.to ?? "—"}</span>
                </div>
                {b.ride?.departureTime && (
                  <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                    <Clock size={12} />
                    {new Date(b.ride.departureTime).toLocaleString()}
                  </div>
                )}
                <p className="mt-1 text-xs text-zinc-500">
                  {b.seats} seat{b.seats > 1 ? "s" : ""}
                  {b.ride?.driverName ? <> · Driver {formatNameShort(b.ride.driverName)}</> : null}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                <StatusBadge status={b.status} />
                {(b.status === "pending" || b.status === "confirmed") && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-zinc-700 text-zinc-300 hover:bg-zinc-800"
                    onClick={() => void handleCancel(b.id, b.rideId)}
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
