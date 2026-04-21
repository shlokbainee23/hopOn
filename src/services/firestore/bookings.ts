import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
  type DocumentData,
  type QuerySnapshot,
  type Transaction,
  type Unsubscribe,
} from "firebase/firestore";
import { getDb } from "@/services/firebase";
import { createConversationForConfirmedBooking } from "@/services/firestore/conversations";
import { createNotification } from "@/services/firestore/notifications";
import { getRide } from "@/services/firestore/rides";
import type { Booking, FirestoreBooking, FirestoreBookingStatus, FirestoreRide, FirestoreRideStatus, Ride } from "@/types";
import { reportFirestoreError } from "@/utils/firestoreErrors";

const bookingsCol = "bookings";

function normalizeBookingStatus(raw: unknown): FirestoreBookingStatus {
  if (raw === "pending" || raw === "confirmed" || raw === "rejected" || raw === "cancelled") return raw;
  if (raw === "accepted") return "confirmed";
  return "pending";
}

function bookingFromFirestore(id: string, data: FirestoreBooking | Record<string, unknown>, ride?: Ride | null): Booking {
  const d = data as Record<string, unknown>;
  const created =
    d.createdAt && typeof (d.createdAt as { toDate?: () => Date }).toDate === "function"
      ? (d.createdAt as { toDate: () => Date }).toDate().toISOString()
      : undefined;
  return {
    id,
    rideId: String(d.rideId ?? ""),
    ride: ride ?? undefined,
    passengerId: String(d.passengerId ?? ""),
    passengerName: String(d.passengerName ?? ""),
    driverId: String(d.driverId ?? ""),
    status: normalizeBookingStatus(d.status),
    seats: Number(d.seats) || 1,
    createdAt: created,
  };
}

export async function assertNoDuplicateBooking(rideId: string, passengerId: string): Promise<void> {
  try {
    const q = query(
      collection(getDb(), bookingsCol),
      where("rideId", "==", rideId),
      where("passengerId", "==", passengerId),
      where("status", "in", ["pending", "confirmed"]),
      limit(1),
    );
    const snap = await getDocs(q);
    if (!snap.empty) throw new Error("You already have an active booking for this ride.");
  } catch (err) {
    if (err instanceof Error && err.message.includes("already have")) throw err;
    reportFirestoreError("assertNoDuplicateBooking", err);
    throw new Error("Could not verify existing bookings. Please try again.");
  }
}

export async function createBookingRequest(input: {
  rideId: string;
  passengerId: string;
  passengerName: string;
  seats?: number;
  paymentMethod?: "wallet" | "cash";
  pickupPoint?: string;
  messageToDriver?: string;
}): Promise<{ bookingId: string; seatsLeft: number }> {
  const rawSeats = Number(input.seats ?? 1);
  const seats = Number.isFinite(rawSeats) ? Math.min(8, Math.max(1, Math.floor(rawSeats))) : 1;

  await assertNoDuplicateBooking(input.rideId, input.passengerId);

  const bookingRef = doc(collection(getDb(), bookingsCol));
  const rideRef = doc(getDb(), "rides", input.rideId);

  try {
    const { seatsLeft, driverId } = await runTransaction(getDb(), async (tx: Transaction) => {
      const rideSnap = await tx.get(rideRef);
      if (!rideSnap.exists()) throw new Error("Ride not found");
      const ride = rideSnap.data() as FirestoreRide;
      const driverIdResolved = String(ride.driverId ?? "");
      if (ride.status !== "active") throw new Error("Ride is not available for booking.");
      const avail = Number(ride.seatsAvailable ?? 0);
      if (avail < seats) throw new Error("Not enough seats.");

      const nextAvail = avail - seats;
      const rideStatus: FirestoreRideStatus = nextAvail <= 0 ? "full" : "active";

      tx.set(bookingRef, {
        bookingId: bookingRef.id,
        rideId: input.rideId,
        passengerId: input.passengerId,
        passengerName: input.passengerName,
        driverId: driverIdResolved,
        status: "pending" as const,
        seats,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      } satisfies Omit<FirestoreBooking, "createdAt" | "updatedAt"> & {
        createdAt: ReturnType<typeof serverTimestamp>;
        updatedAt: ReturnType<typeof serverTimestamp>;
      });

      tx.update(rideRef, {
        seatsAvailable: nextAvail,
        status: rideStatus,
        updatedAt: serverTimestamp(),
      });

      return { seatsLeft: Math.max(0, nextAvail), driverId: driverIdResolved };
    });

    await createNotification({
      userId: driverId,
      type: "booking_request",
      title: "New Ride Request! 🚗",
      message: `${input.passengerName} wants to join your ride. Check Requests to accept.`,
      relatedRideId: input.rideId,
      relatedBookingId: bookingRef.id,
    });

    return { bookingId: bookingRef.id, seatsLeft };
  } catch (err) {
    if (err instanceof Error && ["Ride not found", "Ride is not available for booking.", "Not enough seats."].includes(err.message)) {
      throw err;
    }
    reportFirestoreError("createBookingRequest", err, "Could not create booking. Please try again.");
    throw err instanceof Error ? err : new Error("Could not create booking.");
  }
}

export async function acceptBooking(bookingId: string, driverId: string): Promise<number> {
  const bookingRef = doc(getDb(), bookingsCol, bookingId);

  try {
    const bSnap = await getDoc(bookingRef);
    if (!bSnap.exists()) throw new Error("Booking not found");
    const b = bSnap.data() as FirestoreBooking;
    if (String(b.driverId ?? "") !== driverId) throw new Error("Forbidden");
    if (b.status !== "pending") throw new Error("Booking is not pending.");

    const rideRef = doc(getDb(), "rides", b.rideId);
    const rideSnap = await getDoc(rideRef);
    if (!rideSnap.exists()) throw new Error("Ride not found");
    const ride = rideSnap.data() as FirestoreRide;
    const seatsLeft = Math.max(0, Number(ride.seatsAvailable ?? 0));

    await updateDoc(bookingRef, {
      status: "confirmed" as FirestoreBookingStatus,
      updatedAt: serverTimestamp(),
    });
    const rideMeta = await getRide(b.rideId);
    const driverName = rideMeta?.driverName ?? "Driver";

    let chatReady = true;
    try {
      await createConversationForConfirmedBooking({
        bookingId,
        rideId: b.rideId,
        driverId,
        driverName,
        passengerId: b.passengerId,
        passengerName: b.passengerName,
      });
    } catch (convErr) {
      chatReady = false;
      console.error("acceptBooking/conversation:", convErr);
    }

    await createNotification({
      userId: b.passengerId,
      type: "booking_confirmed",
      title: "Booking Confirmed! 🎉",
      message: chatReady
        ? `${driverName} accepted your ride request. Open Messages to chat.`
        : `${driverName} accepted your ride request.`,
      relatedRideId: b.rideId,
      relatedBookingId: bookingId,
      ...(chatReady ? { conversationId: bookingId } : {}),
    });

    await createNotification({
      userId: driverId,
      type: "booking_confirmed",
      title: "You accepted a request",
      message: chatReady
        ? `You confirmed ${b.passengerName}'s booking. Open Messages to chat.`
        : `You confirmed ${b.passengerName}'s booking.`,
      relatedRideId: b.rideId,
      relatedBookingId: bookingId,
      ...(chatReady ? { conversationId: bookingId } : {}),
    });

    return seatsLeft;
  } catch (err) {
    if (err instanceof Error && ["Booking not found", "Forbidden", "Booking is not pending.", "Ride not found"].includes(err.message)) {
      throw err;
    }
    reportFirestoreError("acceptBooking", err, "Could not accept booking. Please try again.");
    throw err instanceof Error ? err : new Error("Could not accept booking.");
  }
}

export async function rejectBooking(bookingId: string, driverId: string): Promise<void> {
  const bookingRef = doc(getDb(), bookingsCol, bookingId);

  try {
    const bSnap = await getDoc(bookingRef);
    if (!bSnap.exists()) throw new Error("Booking not found");
    const b = bSnap.data() as FirestoreBooking;
    if (String(b.driverId ?? "") !== driverId) throw new Error("Forbidden");
    if (b.status !== "pending") throw new Error("Booking is not pending.");

    const rideRef = doc(getDb(), "rides", b.rideId);
    const rideSnap = await getDoc(rideRef);
    if (!rideSnap.exists()) throw new Error("Ride not found");
    const ride = rideSnap.data() as FirestoreRide;

    const nextAvail = Number(ride.seatsAvailable ?? 0) + b.seats;
    const maxSeats = Number(ride.seats) || 1;
    let rideStatus: FirestoreRideStatus = ride.status;
    if (rideStatus === "full" && nextAvail > 0) rideStatus = "active";

    await updateDoc(bookingRef, {
      status: "rejected" as FirestoreBookingStatus,
      updatedAt: serverTimestamp(),
    });
    await updateDoc(rideRef, {
      seatsAvailable: Math.min(maxSeats, nextAvail),
      status: rideStatus,
      updatedAt: serverTimestamp(),
    });
    const rideMeta = await getRide(b.rideId);
    const driverName = rideMeta?.driverName ?? "Driver";
    await createNotification({
      userId: b.passengerId,
      type: "booking_rejected",
      title: "Booking Update",
      message: `${driverName} could not accommodate your request this time.`,
      relatedRideId: b.rideId,
      relatedBookingId: bookingId,
    });
  } catch (err) {
    if (err instanceof Error && ["Booking not found", "Forbidden", "Booking is not pending.", "Ride not found"].includes(err.message)) {
      throw err;
    }
    reportFirestoreError("rejectBooking", err, "Could not reject booking. Please try again.");
    throw err instanceof Error ? err : new Error("Could not reject booking.");
  }
}

export async function cancelBookingByPassenger(bookingId: string, passengerId: string): Promise<void> {
  const bookingRef = doc(getDb(), bookingsCol, bookingId);

  try {
    await runTransaction(getDb(), async (tx: Transaction) => {
      const bSnap = await tx.get(bookingRef);
      if (!bSnap.exists()) throw new Error("Booking not found");
      const b = bSnap.data() as FirestoreBooking;
      if (String(b.passengerId ?? "") !== passengerId) throw new Error("Forbidden");
      if (b.status === "cancelled") throw new Error("Already cancelled.");
      if (b.status !== "pending" && b.status !== "confirmed") {
        throw new Error("This booking can no longer be cancelled.");
      }

      const rideRef = doc(getDb(), "rides", b.rideId);
      const rideSnap = await tx.get(rideRef);
      if (!rideSnap.exists()) throw new Error("Ride not found");
      const ride = rideSnap.data() as FirestoreRide;

      const nextAvail = Number(ride.seatsAvailable ?? 0) + b.seats;
      const maxSeats = Number(ride.seats) || 1;
      let rideStatus: FirestoreRideStatus = ride.status;
      if (rideStatus === "full" && nextAvail > 0) rideStatus = "active";

      tx.update(bookingRef, {
        status: "cancelled" as FirestoreBookingStatus,
        updatedAt: serverTimestamp(),
      });
      tx.update(rideRef, {
        seatsAvailable: Math.min(maxSeats, nextAvail),
        status: rideStatus,
        updatedAt: serverTimestamp(),
      });
    });

    const b = (await getDoc(bookingRef)).data() as FirestoreBooking;
    const bid = String(b.driverId ?? "");
    if (b.status === "cancelled" && bid) {
      const ride = await getRide(b.rideId);
      await createNotification({
        userId: bid,
        type: "ride_cancelled",
        title: "Booking cancelled",
        message: ride
          ? `${b.passengerName} cancelled their booking for ${ride.from} → ${ride.to}.`
          : "A passenger cancelled a booking.",
        relatedRideId: b.rideId,
        relatedBookingId: bookingId,
      });
    }
  } catch (err) {
    if (
      err instanceof Error &&
      ["Booking not found", "Forbidden", "Already cancelled.", "This booking can no longer be cancelled.", "Ride not found"].includes(err.message)
    ) {
      throw err;
    }
    reportFirestoreError("cancelBookingByPassenger", err, "Could not cancel booking. Please try again.");
    throw err instanceof Error ? err : new Error("Could not cancel booking.");
  }
}

export function subscribePassengerBookings(
  passengerId: string,
  onNext: (rows: Booking[]) => void,
  onError?: (e: Error) => void,
): Unsubscribe {
  let q;
  try {
    q = query(
      collection(getDb(), bookingsCol),
      where("passengerId", "==", passengerId),
      orderBy("createdAt", "desc"),
      limit(40),
    );
  } catch (err) {
    reportFirestoreError("subscribePassengerBookings/buildQuery", err);
    onNext([]);
    return () => {};
  }

  return onSnapshot(
    q,
    async (snap: QuerySnapshot<DocumentData>) => {
      try {
        const rideIds = [...new Set(snap.docs.map((d) => (d.data() as FirestoreBooking).rideId as string))];
        const rides = new Map<string, Ride | null>();
        await Promise.all(
          rideIds.map(async (id) => {
            try {
              rides.set(id, await getRide(id));
            } catch (e) {
              console.error("Firestore error:", e);
              rides.set(id, null);
            }
          }),
        );
        const rows = snap.docs.map((d) =>
          bookingFromFirestore(d.id, d.data() as FirestoreBooking, rides.get((d.data() as FirestoreBooking).rideId)),
        );
        onNext(rows);
      } catch (err) {
        reportFirestoreError("subscribePassengerBookings/snapshot", err);
        onNext([]);
      }
    },
    (err: Error) => {
      reportFirestoreError("subscribePassengerBookings", err);
      onError?.(err);
    },
  );
}

export function subscribeDriverPendingRequests(
  driverId: string,
  onNext: (rows: Booking[]) => void,
  onError?: (e: Error) => void,
): Unsubscribe {
  let q;
  try {
    q = query(
      collection(getDb(), bookingsCol),
      where("driverId", "==", driverId),
      where("status", "==", "pending"),
      orderBy("createdAt", "desc"),
      limit(40),
    );
  } catch (err) {
    reportFirestoreError("subscribeDriverPendingRequests/buildQuery", err);
    onNext([]);
    return () => {};
  }

  return onSnapshot(
    q,
    async (snap: QuerySnapshot<DocumentData>) => {
      try {
        const rideIds = [...new Set(snap.docs.map((d) => (d.data() as FirestoreBooking).rideId as string))];
        const rides = new Map<string, Ride | null>();
        await Promise.all(
          rideIds.map(async (id) => {
            try {
              rides.set(id, await getRide(id));
            } catch (e) {
              console.error("Firestore error:", e);
              rides.set(id, null);
            }
          }),
        );
        onNext(
          snap.docs.map((d) =>
            bookingFromFirestore(d.id, d.data() as FirestoreBooking, rides.get((d.data() as FirestoreBooking).rideId)),
          ),
        );
      } catch (err) {
        reportFirestoreError("subscribeDriverPendingRequests/snapshot", err);
        onNext([]);
      }
    },
    (err: Error) => {
      reportFirestoreError("subscribeDriverPendingRequests", err);
      onError?.(err);
    },
  );
}
