import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Calendar,
  Car,
  CheckCircle2,
  Clock,
  IndianRupee,
  MapPin,
  Send,
  Shield,
  Users,
  Wallet,
} from "lucide-react";
import {
  collection,
  limit,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { usePusherChannel } from "@/hooks/usePusher";
import { useAuth } from "@/context/AuthContext";
import { useMiniProfile } from "@/context/MiniProfileContext";
import { useUserProfile } from "@/context/UserProfileContext";
import { getAccessToken } from "@/lib/supabase";
import { completeRide } from "@/services/api/completeRide";
import { createBookingRequest } from "@/services/firestore/bookings";
import { getDb, getFirebaseAuth, waitForFirebaseUser } from "@/services/firebase";
import { subscribeRide } from "@/services/firestore/rides";
import { useRideStore } from "@/store/useRideStore";
import { UX_MSG } from "@/constants/uxMessages";
import type { FirestoreBookingStatus, Ride } from "@/types";
import { pusherBroadcast } from "@/utils/errors";
import { formatNameShort, initialFromName } from "@/utils/nameFormat";
import { cn } from "@/utils/cn";
import { isExpired } from "@/utils/rideLifecycle";

type PaymentMethod = "wallet" | "cash";

export default function RideDetailPage() {
  const { rideId } = useParams<{ rideId: string }>();
  const { user } = useAuth();
  const { rawName } = useUserProfile();
  const { openMiniProfile } = useMiniProfile();
  const navigate = useNavigate();
  const [ride, setRide] = useState<Ride | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [completing, setCompleting] = useState(false);

  const [pickupPoint, setPickupPoint] = useState("");
  const [customPickup, setCustomPickup] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [messageToDriver, setMessageToDriver] = useState("");

  const [bookingStatus, setBookingStatus] = useState<FirestoreBookingStatus | null>(null);
  const [activeBookingId, setActiveBookingId] = useState<string | null>(null);
  const [checkingBooking, setCheckingBooking] = useState(true);
  /** All booking docs for this ride (for trust panel count) */
  const [rideBookingsCount, setRideBookingsCount] = useState<number | null>(null);

  const isDriver = Boolean(ride && user && ride.driverId === user.id);

  useEffect(() => {
    if (!rideId) return;
    const unsub = subscribeRide(
      rideId,
      (r) => {
        setRide(r);
        setLoading(false);
      },
      () => {
        setRide(null);
        setLoading(false);
      },
    );
    return () => unsub();
  }, [rideId]);

  useEffect(() => {
    setPickupPoint("");
    setCustomPickup("");
    setMessageToDriver("");
  }, [rideId]);

  useEffect(() => {
    if (!user?.id || !rideId || isDriver || !ride) {
      setCheckingBooking(false);
      if (!user?.id || isDriver) {
        setBookingStatus(null);
        setActiveBookingId(null);
      }
      return;
    }

    setCheckingBooking(true);
    const q = query(
      collection(getDb(), "bookings"),
      where("rideId", "==", rideId),
      where("passengerId", "==", user.id),
      limit(1),
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        try {
          if (!snap.empty) {
            const d = snap.docs[0];
            const st = d.data().status as string;
            if (st === "pending" || st === "confirmed" || st === "rejected" || st === "cancelled") {
              setBookingStatus(st);
            } else {
              setBookingStatus("pending");
            }
            setActiveBookingId(d.id);
          } else {
            setBookingStatus(null);
            setActiveBookingId(null);
          }
        } catch (err) {
          console.error(err);
          toast.error("Something went wrong. Please try again.");
        } finally {
          setCheckingBooking(false);
        }
      },
      (err) => {
        console.error(err);
        toast.error("Something went wrong. Please try again.");
        setCheckingBooking(false);
      },
    );

    return () => unsub();
  }, [user?.id, rideId, isDriver, ride]);

  useEffect(() => {
    if (!rideId) return;
    let innerUnsub: (() => void) | null = null;
    let cancelled = false;

    void waitForFirebaseUser().then(
      () => {
        if (cancelled) return;
        const fbUid = getFirebaseAuth().currentUser?.uid;
        if (!fbUid) {
          setRideBookingsCount(null);
          return;
        }

        // Firestore rules: bookings reads are only allowed when passengerId==uid OR driverId==uid.
        // When you're the driver, this still counts ALL bookings for this ride because all docs share driverId.
        const q =
          ride?.driverId === user?.id
            ? query(collection(getDb(), "bookings"), where("rideId", "==", rideId), where("driverId", "==", fbUid))
            : query(collection(getDb(), "bookings"), where("rideId", "==", rideId), where("passengerId", "==", fbUid));

        innerUnsub = onSnapshot(
          q,
          (snap) => setRideBookingsCount(snap.size),
          (err) => {
            console.error(err);
            setRideBookingsCount(null);
          },
        );
      },
      (err) => {
        console.error(err);
        setRideBookingsCount(null);
      },
    );

    return () => {
      cancelled = true;
      innerUnsub?.();
    };
  }, [rideId, ride?.driverId, user?.id]);

  usePusherChannel(rideId ? `ride-${rideId}` : null, {
    "seat-updated": (data: unknown) => {
      const { seatsLeft } = data as { seatsLeft: number };
      setRide((prev) => (prev ? { ...prev, seatsLeft } : prev));
    },
    "ride-status-changed": (data: unknown) => {
      const { status } = data as { status: Ride["status"] };
      setRide((prev) => (prev ? { ...prev, status } : prev));
      if (status === "cancelled") toast.error("This ride was cancelled.");
    },
  });

  const pickupOptions = useMemo(() => ride?.pickupPoints?.filter(Boolean) ?? [], [ride]);

  async function handleBook() {
    if (!ride || !user) return;
    const pickup = pickupOptions.length ? (pickupPoint || customPickup).trim() : customPickup.trim();
    if (!pickup) {
      toast.error("Select or enter a pickup point.");
      return;
    }
    setSubmitting(true);
    try {
      const name = rawName.trim();
      if (!name) {
        toast.error("Please set your name in your profile first.");
        return;
      }
      const { seatsLeft, bookingId } = await createBookingRequest({
        rideId: ride.id,
        passengerId: user.id,
        passengerName: name,
        seats: 1,
        paymentMethod,
        pickupPoint: pickup,
        messageToDriver: messageToDriver.trim(),
      });
      setRide((prev) => {
        if (!prev) return prev;
        const nextStatus: Ride["status"] =
          seatsLeft <= 0 ? "full" : prev.status === "full" && seatsLeft > 0 ? "active" : prev.status;
        return { ...prev, seatsLeft, status: nextStatus };
      });
      setBookingStatus("pending");
      setActiveBookingId(bookingId);
      useRideStore.getState().updateRideSeat(ride.id, seatsLeft);
      try {
        await pusherBroadcast(() => getAccessToken(), {
          channel: "public-rides",
          event: "seat-updated",
          data: { rideId: ride.id, seatsLeft },
        });
        await pusherBroadcast(() => getAccessToken(), {
          channel: `ride-${ride.id}`,
          event: "seat-updated",
          data: { rideId: ride.id, seatsLeft },
        });
      } catch (pusherErr) {
        console.error("Pusher broadcast:", pusherErr);
      }
      toast.success(UX_MSG.rideBookedSuccess);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "";
      if (["Not enough seats.", "Ride is not available for booking.", "Ride not found"].includes(msg)) {
        toast.error(msg);
      } else {
        toast.error(UX_MSG.genericError);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-full min-h-0 flex-1 flex-col gap-2">
        <Skeleton className="h-7 w-40 shrink-0 bg-zinc-800" />
        <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]">
          <Skeleton className="min-h-[240px] rounded-xl bg-zinc-800 lg:min-h-0" />
          <Skeleton className="min-h-[180px] rounded-xl bg-zinc-800" />
        </div>
      </div>
    );
  }

  if (!ride) {
    return (
      <div className="hopon-glass flex min-h-[200px] flex-col items-center justify-center rounded-2xl py-12 text-center text-zinc-400">
        <p className="font-medium text-white">Ride not found</p>
        <Button asChild variant="link" className="mt-2 text-brand-400">
          <Link to="/find">Back to Find Rides</Link>
        </Button>
      </div>
    );
  }

  const dep = new Date(ride.departureTime);
  const dateStr = dep.toLocaleDateString(undefined, { month: "short", day: "numeric", weekday: "short" });
  const timeStr = dep.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  const rideIsCompleted = ride.status === "completed";
  const rideIsExpired = isExpired(ride);
  const canMarkComplete =
    isDriver && (ride.status === "active" || ride.status === "full");
  const canBook =
    !rideIsCompleted &&
    !rideIsExpired &&
    ride.status === "active" &&
    ride.seatsLeft > 0 &&
    ride.driverId !== user?.id;

  async function handleCompleteRide() {
    if (!rideId || !isDriver || completing) return;
    setCompleting(true);
    try {
      await completeRide(rideId);
      setRide((prev) => (prev ? { ...prev, status: "completed" } : prev));
      try {
        await pusherBroadcast(() => getAccessToken(), {
          channel: "public-rides",
          event: "ride-status-changed",
          data: { rideId, status: "completed" as Ride["status"] },
        });
        await pusherBroadcast(() => getAccessToken(), {
          channel: `ride-${rideId}`,
          event: "ride-status-changed",
          data: { rideId, status: "completed" as Ride["status"] },
        });
      } catch (e) {
        console.error("Pusher broadcast:", e);
      }
      toast.success(UX_MSG.rideCompletedSuccess);
    } catch (e) {
      console.error(e);
      toast.error(UX_MSG.genericError);
    } finally {
      setCompleting(false);
    }
  }

  const vehicleLine =
    [ride.vehicleName, ride.vehicleModel ? `[${ride.vehicleModel}]` : ""].filter(Boolean).join(" ") || ride.vehicle;

  const seatsFilled = Math.max(0, Math.min(ride.seats, ride.seats - ride.seatsLeft));
  const availabilityLabel =
    ride.status === "full"
      ? "Full"
      : ride.status === "active"
        ? "Active"
        : ride.status.charAt(0).toUpperCase() + ride.status.slice(1);

  const shell =
    "rounded-xl border border-white/[0.08] bg-gradient-to-br from-white/[0.06] via-zinc-950/40 to-zinc-950/80 shadow-[0_0_32px_-14px_rgba(255,122,26,0.25),inset_0_1px_0_0_rgba(255,255,255,0.05)]";

  const summaryPanel = (
    <div
      className={cn(
        shell,
        "relative flex flex-col gap-3 p-3 lg:sticky lg:top-0 lg:max-h-[calc(100dvh-5.5rem)] lg:overflow-y-auto",
      )}
    >
      <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-brand-500/20 blur-3xl" />
      <div className="relative">
        <p className="hopon-label text-brand-400/95">Ride summary</p>
        {rideIsCompleted && (
          <div className="mt-2 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/[0.1] px-2.5 py-2 text-[11px] text-emerald-200 shadow-[0_0_20px_-10px_rgba(16,185,129,0.45)]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span className="font-semibold leading-tight">Ride completed</span>
          </div>
        )}
        <div className="mt-2 flex items-baseline justify-between gap-2">
          <span className="hopon-value !text-3xl">₹{ride.price}</span>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ring-1",
              rideIsCompleted
                ? "bg-violet-500/15 text-violet-200 ring-violet-500/25"
                : "bg-emerald-500/15 text-emerald-400 ring-emerald-500/25",
            )}
          >
            {ride.status}
          </span>
        </div>
        <p className="hopon-label mt-1">per seat</p>
      </div>
      <div className="relative space-y-2 border-t border-white/[0.06] pt-3 text-[12px]">
        <div className="flex items-center gap-2 text-zinc-300">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-400" />
          <span className="min-w-0 truncate font-medium text-white">{ride.from}</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-brand-500/70" />
          <span className="min-w-0 truncate font-medium text-white">{ride.to}</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-zinc-400">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3 w-3 text-brand-500/80" />
            {dateStr}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3 text-brand-500/80" />
            {timeStr}
          </span>
        </div>
        <div className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400">
          <Users className="h-3.5 w-3.5 text-brand-500/80" />
          <span className="text-zinc-200">
            {ride.seatsLeft}/{ride.seats} seats left
          </span>
        </div>
      </div>

      <div className="relative mt-auto border-t border-white/[0.06] pt-3">
        {rideIsCompleted ? (
          <p className="text-center text-[11px] leading-relaxed text-zinc-500">
            Booking is closed. Summary above is read-only.
          </p>
        ) : isDriver ? (
          <div className="space-y-2">
            <div className="rounded-lg border border-brand-500/25 bg-brand-500/[0.08] px-3 py-2.5 text-center shadow-[0_0_24px_-12px_rgba(255,122,26,0.4)]">
              <p className="text-xs font-semibold text-brand-200">You are hosting this ride</p>
              <button
                type="button"
                onClick={() => navigate("/driver/requests")}
                className="mt-1.5 text-[11px] font-semibold text-brand-400 transition hover:text-brand-300"
              >
                View booking requests →
              </button>
            </div>
            {canMarkComplete && (
              <Button
                type="button"
                variant="secondary"
                className="h-10 w-full border-brand-500/35 bg-brand-500/10 text-sm font-semibold text-brand-100 shadow-[0_0_20px_-10px_rgba(255,122,26,0.35)] hover:bg-brand-500/20"
                disabled={completing}
                onClick={() => void handleCompleteRide()}
              >
                {completing ? "Completing…" : "Mark as Completed"}
              </Button>
            )}
          </div>
        ) : !user ? (
          <Button asChild className="h-10 w-full shadow-glow-brand">
            <Link to="/login">Log in to book</Link>
          </Button>
        ) : rideIsExpired ? (
          <p className="text-center text-[11px] leading-relaxed text-zinc-500">
            Departure time has passed — booking is closed.
          </p>
        ) : checkingBooking ? (
          <div className="flex justify-center py-4">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
          </div>
        ) : bookingStatus === "pending" ? (
          <p className="text-center text-[11px] font-medium text-amber-300/95">Request pending driver review</p>
        ) : bookingStatus === "confirmed" ? (
          <div className="space-y-2">
            <p className="text-center text-[11px] font-semibold text-emerald-400">Seat confirmed</p>
            {activeBookingId && (
              <Button
                type="button"
                className="h-10 w-full shadow-glow-brand"
                onClick={() => navigate(`/messages/${activeBookingId}`)}
              >
                Open chat
              </Button>
            )}
          </div>
        ) : bookingStatus === "rejected" ? (
          <p className="text-center text-[11px] text-red-400/95">Request not accepted</p>
        ) : bookingStatus === "cancelled" ? (
          <p className="text-center text-[11px] text-zinc-500">Booking cancelled</p>
        ) : rideIsCompleted ? (
          <p className="text-center text-[11px] font-medium text-emerald-400/95">Ride completed</p>
        ) : ride.seatsLeft === 0 || ride.status !== "active" ? (
          <p className="text-center text-[11px] text-zinc-500">Unavailable</p>
        ) : (
          <Button
            type="button"
            className="h-11 w-full text-sm font-bold shadow-glow-brand"
            disabled={submitting || !canBook}
            onClick={() => void handleBook()}
          >
            {submitting ? "Requesting…" : "Request to join"}
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <div className="mb-2 flex shrink-0 items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-zinc-400 transition hover:text-brand-400 md:text-sm"
        >
          <ArrowLeft className="h-3.5 w-3.5 md:h-4 md:w-4" />
          Back
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(260px,30%)] lg:items-start lg:gap-4">
        {/* Summary first on narrow screens */}
        <div className="order-1 shrink-0 lg:order-2 lg:min-h-0">{summaryPanel}</div>

        {/* Main column */}
        <div className="order-2 min-h-0 space-y-2.5 overflow-y-auto overflow-x-hidden pr-0.5 lg:order-1 lg:max-h-[calc(100dvh-5.5rem)]">
          <div className={cn(shell, "relative p-3 md:p-4")}>
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_80%_at_0%_0%,rgba(255,122,26,0.12),transparent_55%)]" />
            <div className="relative flex flex-wrap items-center gap-2 border-b border-white/[0.06] pb-2.5">
              <span className="hopon-card-title min-w-0 flex-1 !text-[15px] leading-tight md:!text-base">{ride.from}</span>
              <div className="flex shrink-0 items-center gap-1.5 px-1">
                <span className="h-px w-6 bg-gradient-to-r from-brand-500/50 to-brand-400 md:w-10" />
                <ArrowRight className="h-4 w-4 text-brand-400 drop-shadow-[0_0_8px_rgba(255,122,26,0.45)]" />
                <span className="h-px w-6 bg-gradient-to-l from-brand-500/50 to-brand-400 md:w-10" />
              </div>
              <span className="hopon-card-title min-w-0 flex-1 text-right !text-[15px] leading-tight md:!text-base">{ride.to}</span>
            </div>

            <div className="relative mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-white/[0.05] pb-2.5 text-[11px] md:text-xs">
              <span className="inline-flex items-center gap-1 text-zinc-300">
                <Calendar className="h-3.5 w-3.5 text-brand-500" />
                <span className="font-medium text-zinc-200">{dateStr}</span>
              </span>
              <span className="text-zinc-600">·</span>
              <span className="inline-flex items-center gap-1 text-zinc-300">
                <Clock className="h-3.5 w-3.5 text-brand-500" />
                <span className="font-medium text-zinc-200">{timeStr}</span>
              </span>
              <span className="text-zinc-600">·</span>
              <span className="inline-flex items-center gap-1 text-zinc-300">
                <Users className="h-3.5 w-3.5 text-brand-500" />
                <span className="font-medium text-zinc-200">
                  {ride.seatsLeft}/{ride.seats} seats
                </span>
              </span>
              <span className="text-zinc-600">·</span>
              <span className="inline-flex items-center gap-1 font-semibold text-brand-300">
                <IndianRupee className="h-3.5 w-3.5" />₹{ride.price}
                <span className="font-normal text-zinc-500">/seat</span>
              </span>
            </div>

            <div className="relative mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-zinc-400 md:text-xs">
              <Car className="h-3.5 w-3.5 shrink-0 text-brand-500/90" />
              <span className="font-medium text-zinc-200">{vehicleLine}</span>
              {ride.vehicleNumber ? (
                <>
                  <span className="text-zinc-600">·</span>
                  <span className="rounded bg-zinc-950/80 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300 ring-1 ring-white/10">
                    {ride.vehicleNumber}
                  </span>
                </>
              ) : null}
              {ride.isAC !== undefined && (
                <>
                  <span className="text-zinc-600">·</span>
                  <span>{ride.isAC ? "AC" : "Non-AC"}</span>
                </>
              )}
              <span className="text-zinc-600">·</span>
              <span className="capitalize">{ride.vehicleType === "bike" ? "Bike" : "Car"}</span>
            </div>

            {pickupOptions.length > 0 && (
              <div className="relative mt-2.5 border-t border-white/[0.05] pt-2.5">
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-500">Pickup points</p>
                <div className="flex flex-wrap gap-1.5">
                  {pickupOptions.map((p) => (
                    <span
                      key={p}
                      className="inline-flex items-center gap-1 rounded-md border border-sky-500/25 bg-sky-500/[0.06] px-2 py-0.5 text-[10px] font-medium text-zinc-300"
                    >
                      <MapPin className="h-3 w-3 text-sky-400/90" />
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="relative mt-2.5 flex items-center gap-2.5 border-t border-white/[0.05] pt-2.5">
              <button
                type="button"
                className="group flex min-w-0 flex-1 items-center gap-2.5 rounded-lg text-left transition hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/45"
                onClick={() =>
                  openMiniProfile({
                    userId: ride.driverId,
                    fallbackName: ride.driverName,
                    routeFrom: ride.from,
                    routeTo: ride.to,
                  })
                }
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-600 text-sm font-bold text-white shadow-[0_0_16px_-4px_rgba(255,122,26,0.55)]">
                  {initialFromName(ride.driverName)}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white underline-offset-2 group-hover:underline">
                    {formatNameShort(ride.driverName)}
                  </p>
                  <p className="text-[10px] text-zinc-500">Driver · Tap for profile · {ride.vehicleType === "bike" ? "Bike" : "Car"}</p>
                </div>
              </button>
            </div>
          </div>

          {!isDriver && (
            <div className={cn(shell, "p-3 md:p-4")}>
              <h2 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-white">
                <Send className="h-4 w-4 text-brand-500" />
                Book this ride
              </h2>

              {rideIsCompleted ? (
                <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/[0.07] px-3 py-4 text-center">
                  <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-emerald-400" />
                  <p className="text-sm font-semibold text-emerald-300">Ride completed</p>
                  <p className="mt-1 text-[11px] text-zinc-400">This ride has ended. New bookings are not accepted.</p>
                </div>
              ) : rideIsExpired ? (
                <div className="rounded-lg border border-zinc-700/80 bg-zinc-950/50 px-3 py-4 text-center">
                  <Clock className="mx-auto mb-2 h-7 w-7 text-zinc-500" />
                  <p className="text-sm font-semibold text-zinc-300">Departure time has passed</p>
                  <p className="mt-1 text-[11px] text-zinc-500">Booking is closed for this listing.</p>
                </div>
              ) : !user ? (
                <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/50 px-3 py-3 text-center">
                  <p className="mb-2 text-xs text-zinc-400">Log in to request a seat.</p>
                  <Button asChild size="sm" className="shadow-glow-brand lg:hidden">
                    <Link to="/login">Log in</Link>
                  </Button>
                  <p className="hidden text-[11px] text-zinc-500 lg:block">Use Log in to book in the summary panel.</p>
                </div>
              ) : checkingBooking ? (
                <div className="flex justify-center py-4">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
                </div>
              ) : bookingStatus === "pending" ? (
                <div className="space-y-1 rounded-lg border border-amber-500/25 bg-amber-500/[0.07] px-3 py-2.5 text-center">
                  <p className="text-sm font-semibold text-amber-400">Request pending</p>
                  <p className="text-[11px] text-zinc-400">Waiting for the driver to accept.</p>
                </div>
              ) : bookingStatus === "confirmed" ? (
                <div className="space-y-1 rounded-lg border border-emerald-500/25 bg-emerald-500/[0.07] px-3 py-2.5 text-center">
                  <p className="text-sm font-semibold text-emerald-400">Booking confirmed</p>
                  <p className="text-[11px] text-zinc-400">Your seat is reserved — open chat from the summary panel.</p>
                </div>
              ) : bookingStatus === "rejected" ? (
                <div className="rounded-lg border border-red-500/25 bg-red-500/[0.07] px-3 py-2.5 text-center">
                  <p className="text-sm font-semibold text-red-400">Request not accepted</p>
                  <p className="mt-0.5 text-[11px] text-zinc-400">The driver could not accommodate you this time.</p>
                </div>
              ) : bookingStatus === "cancelled" ? (
                <div className="rounded-lg border border-zinc-700 bg-zinc-950/60 px-3 py-2.5 text-center text-[11px] text-zinc-400">
                  This booking was cancelled
                </div>
              ) : ride.seatsLeft === 0 || ride.status !== "active" ? (
                <div className="rounded-lg border border-zinc-800 bg-zinc-950/50 px-3 py-2.5 text-center">
                  <p className="text-sm font-semibold text-zinc-400">Ride is full or not available</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <Label className="text-[11px] text-zinc-400">Select pickup point *</Label>
                    {pickupOptions.length > 0 ? (
                      <select
                        className="hopon-select mt-1 h-9 min-h-9 text-sm"
                        value={pickupPoint}
                        onChange={(e) => setPickupPoint(e.target.value)}
                      >
                        <option value="">Choose your pickup point</option>
                        {pickupOptions.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <Input
                        className="mt-1 h-9"
                        placeholder="Where should the driver pick you up?"
                        value={customPickup}
                        onChange={(e) => setCustomPickup(e.target.value)}
                      />
                    )}
                  </div>

                  <div>
                    <Label className="text-[11px] text-zinc-400">Payment method</Label>
                    <div className="mt-1.5 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("cash")}
                        className={cn(
                          "flex h-9 items-center justify-center gap-1.5 rounded-lg border text-xs font-semibold transition-colors",
                          paymentMethod === "cash"
                            ? "border-brand-500 bg-brand-500/15 text-white shadow-[0_0_16px_-8px_rgba(255,122,26,0.5)]"
                            : "border-zinc-700 bg-zinc-950 text-zinc-300 hover:bg-zinc-800",
                        )}
                      >
                        <Banknote className="h-4 w-4" />
                        Cash
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("wallet")}
                        className={cn(
                          "flex h-9 items-center justify-center gap-1.5 rounded-lg border text-xs font-semibold transition-colors",
                          paymentMethod === "wallet"
                            ? "border-brand-500 bg-brand-500/15 text-white shadow-[0_0_16px_-8px_rgba(255,122,26,0.5)]"
                            : "border-zinc-700 bg-zinc-950 text-zinc-300 hover:bg-zinc-800",
                        )}
                      >
                        <Wallet className="h-4 w-4" />
                        Wallet
                      </button>
                    </div>
                  </div>

                  <div>
                    <Label className="text-[11px] text-zinc-400">Message to driver (optional)</Label>
                    <textarea
                      className="hopon-textarea mt-1 min-h-[72px] resize-y py-2 text-sm"
                      placeholder="Message to driver (optional)…"
                      value={messageToDriver}
                      onChange={(e) => setMessageToDriver(e.target.value)}
                    />
                  </div>

                  <p className="text-center text-[10px] text-zinc-500 lg:hidden">The driver will accept or reject your request</p>

                  <Button
                    type="button"
                    className="h-10 w-full text-sm lg:hidden"
                    disabled={submitting || !canBook}
                    onClick={() => void handleBook()}
                  >
                    {submitting ? "Requesting…" : "Request to join"}
                  </Button>
                </div>
              )}
            </div>
          )}

          <div className={cn(shell, "relative overflow-hidden p-3")}>
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_100%_80%_at_100%_100%,rgba(255,122,26,0.1),transparent_55%)]" />
            <div className="relative flex items-center gap-2 border-b border-white/[0.06] pb-2">
              <Shield className="h-3.5 w-3.5 shrink-0 text-brand-400 drop-shadow-[0_0_10px_rgba(255,122,26,0.35)]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-brand-400/90">Trust & activity</span>
            </div>
            <dl className="relative mt-2.5 grid grid-cols-[minmax(0,auto)_minmax(0,1fr)] gap-x-3 gap-y-2 text-[11px] leading-tight">
              <dt className="shrink-0 text-zinc-500">Driver</dt>
              <dd className="min-w-0 text-zinc-100">
                <span className="inline-flex items-center gap-1.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500/25 text-[10px] font-bold text-brand-200 ring-1 ring-brand-500/30">
                    {initialFromName(ride.driverName)}
                  </span>
                  <span>{formatNameShort(ride.driverName)}</span>
                </span>
                <span className="mt-0.5 block text-[10px] text-emerald-400/90">✔ Verified student</span>
              </dd>
              <dt className="text-zinc-500">Seats filled</dt>
              <dd className="tabular-nums text-zinc-100">
                {seatsFilled} <span className="text-zinc-500">/</span> {ride.seats}
              </dd>
              <dt className="text-zinc-500">Ride status</dt>
              <dd>
                <span
                  className={cn(
                    "inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1",
                    ride.status === "active"
                      ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/25"
                      : ride.status === "full"
                        ? "bg-amber-500/15 text-amber-200 ring-amber-500/25"
                        : ride.status === "completed"
                          ? "bg-violet-500/15 text-violet-200 ring-violet-500/30"
                          : "bg-zinc-800/80 text-zinc-300 ring-white/10",
                  )}
                >
                  {availabilityLabel}
                </span>
              </dd>
              <dt className="text-zinc-500">Booking requests</dt>
              <dd className="tabular-nums text-zinc-100">{rideBookingsCount === null ? "—" : rideBookingsCount}</dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
