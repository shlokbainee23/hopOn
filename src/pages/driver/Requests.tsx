import { Check, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useMiniProfile } from "@/context/MiniProfileContext";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import {
  acceptBooking,
  rejectBooking,
  subscribeDriverPendingRequests,
} from "@/services/firestore/bookings";
import { getAccessToken } from "@/lib/supabase";
import { getRide } from "@/services/firestore/rides";
import type { Booking } from "@/types";
import { UX_MSG } from "@/constants/uxMessages";
import { getFirebaseMessage, pusherBroadcast } from "@/utils/errors";
import { formatNameShort, initialFromName } from "@/utils/nameFormat";

export default function RequestsPage() {
  const { user } = useAuth();
  const { openMiniProfile } = useMiniProfile();
  const [requests, setRequests] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = subscribeDriverPendingRequests(
      user.id,
      (rows) => {
        setRequests(rows);
        setLoading(false);
      },
      (e) => {
        setLoading(false);
        console.error("Firestore error:", e);
        toast.error(UX_MSG.genericError);
      },
    );
    return () => unsub();
  }, [user?.id]);

  async function broadcastSeats(rideId: string) {
    const r = await getRide(rideId);
    if (!r) return;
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

  async function handleAccept(req: Booking) {
    if (!user) return;
    setActionLoading(req.id);
    try {
      await acceptBooking(req.id, user.id);
      await broadcastSeats(req.rideId);
      toast.success(`Accepted ${formatNameShort(req.passengerName)}'s request!`);
    } catch (e) {
      console.error(e);
      toast.error(getFirebaseMessage(e) || "Could not accept request. Try again.");
    } finally {
      setActionLoading(null);
    }
  }

  async function handleReject(req: Booking) {
    if (!user) return;
    setActionLoading(req.id);
    try {
      await rejectBooking(req.id, user.id);
      await broadcastSeats(req.rideId);
      toast.success("Request rejected.");
    } catch (e) {
      console.error(e);
      toast.error(getFirebaseMessage(e) || "Could not reject request. Try again.");
    } finally {
      setActionLoading(null);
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
      {requests.length === 0 ? (
        <div className="hopon-glass rounded-3xl p-10 text-center text-zinc-400">No pending requests right now.</div>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => {
            const busy = actionLoading === req.id;
            const shortName = formatNameShort(req.passengerName);
            const firstName = req.passengerName.trim().split(/\s+/)[0] ?? shortName;
            return (
              <div key={req.id} className="hopon-glass space-y-4 rounded-3xl p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-500/20 text-sm font-bold text-brand-200 ring-1 ring-brand-500/35">
                      {initialFromName(req.passengerName)}
                    </div>
                    <div className="min-w-0">
                      <button
                        type="button"
                        className="text-left text-lg font-semibold text-white underline-offset-2 transition hover:text-brand-300 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/45 rounded-sm"
                        onClick={() =>
                          openMiniProfile({
                            userId: req.passengerId,
                            fallbackName: req.passengerName,
                            routeFrom: req.ride?.from,
                            routeTo: req.ride?.to,
                          })
                        }
                      >
                        {shortName}
                      </button>
                      <p className="mt-1 text-sm text-zinc-300">
                        {firstName} requested {req.seats} seat{req.seats > 1 ? "s" : ""}
                        {req.ride && (
                          <>
                            {" "}
                            · {req.ride.from} → {req.ride.to}
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-yellow-500/10 px-3 py-1 text-xs font-semibold text-yellow-400">
                    Pending
                  </span>
                </div>

                <div className="flex gap-3 pt-1">
                  <Button
                    type="button"
                    disabled={busy}
                    className="flex-1 py-2.5 font-bold shadow-glow-brand disabled:opacity-50"
                    onClick={() => void handleAccept(req)}
                  >
                    <Check className="mr-1.5 inline h-4 w-4" />
                    {busy ? "…" : "Accept"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy}
                    className="flex-1 py-2.5 font-bold hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50"
                    onClick={() => void handleReject(req)}
                  >
                    <X className="mr-1.5 inline h-4 w-4" />
                    {busy ? "…" : "Reject"}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
