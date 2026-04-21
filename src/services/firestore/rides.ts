import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  setDoc,
  type Unsubscribe,
} from "firebase/firestore";
import { getDb, getFirebaseAuth, waitForFirebaseUser } from "@/services/firebase";
import type { FirestoreRide, FirestoreRideStatus, Ride } from "@/types";
import { reportFirestoreError } from "@/utils/firestoreErrors";

const ridesCol = "rides";

function normalizeFirestoreRideStatus(raw: unknown): FirestoreRideStatus {
  if (raw === "active" || raw === "full" || raw === "cancelled" || raw === "completed") return raw;
  if (raw === "published") return "active";
  if (raw === "expired" || raw === "ongoing") return "completed";
  return "active";
}

/** Normalize Firestore doc for UI (supports legacy field names). */
export function normalizeRideDoc(id: string, raw: Record<string, unknown>): Ride {
  const depRaw = raw.departureTime;
  const dep =
    depRaw instanceof Timestamp
      ? depRaw.toDate().toISOString()
      : typeof depRaw === "object" && depRaw !== null && "toDate" in depRaw
        ? (depRaw as Timestamp).toDate().toISOString()
        : new Date().toISOString();

  const seats = Number(raw.seats) || 1;
  const seatsAvailRaw = raw.seatsAvailable;
  const seatsAvail =
    seatsAvailRaw !== undefined && seatsAvailRaw !== null
      ? Number(seatsAvailRaw)
      : Math.max(0, seats - Number(raw.seatsBooked ?? 0) - Number(raw.reservedSeats ?? 0));

  const vehicleRaw = raw.vehicle;
  const vehicle =
    typeof vehicleRaw === "string" && vehicleRaw.trim() ? vehicleRaw.trim() : "car";

  return {
    id,
    rideId: String(raw.rideId ?? id),
    driverId: String(raw.driverId ?? ""),
    driverName: String(raw.driverName ?? "Driver"),
    from: String(raw.from ?? ""),
    to: String(raw.to ?? ""),
    departureTime: dep,
    seats,
    seatsLeft: Math.max(0, Number.isFinite(seatsAvail) ? seatsAvail : 0),
    price: Number(raw.price) || 0,
    status: normalizeFirestoreRideStatus(raw.status),
    vehicle,
    vehicleType: typeof raw.vehicleType === "string" ? raw.vehicleType : vehicle === "bike" ? "bike" : "car",
    vehicleName: typeof raw.vehicleName === "string" ? raw.vehicleName : undefined,
    vehicleModel: typeof raw.vehicleModel === "string" ? raw.vehicleModel : undefined,
    vehicleNumber: typeof raw.vehicleNumber === "string" ? raw.vehicleNumber : undefined,
    isAC: typeof raw.isAC === "boolean" ? raw.isAC : undefined,
    pickupPoints: Array.isArray(raw.pickupPoints)
      ? raw.pickupPoints.filter((p): p is string => typeof p === "string")
      : undefined,
    notes: typeof raw.notes === "string" ? raw.notes : undefined,
  };
}

export function rideFromFirestore(id: string, data: FirestoreRide | Record<string, unknown>): Ride {
  return normalizeRideDoc(id, data as Record<string, unknown>);
}

export async function getRide(rideId: string): Promise<Ride | null> {
  try {
    await waitForFirebaseUser().catch(() => null);
    if (!getFirebaseAuth().currentUser) return null;
    const ref = doc(getDb(), ridesCol, rideId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return rideFromFirestore(snap.id, snap.data() as FirestoreRide);
  } catch (err) {
    reportFirestoreError("getRide", err);
    return null;
  }
}

export function subscribeRide(rideId: string, onNext: (ride: Ride | null) => void, onError?: (e: Error) => void): Unsubscribe {
  let innerUnsub: Unsubscribe | null = null;
  let cancelled = false;

  void waitForFirebaseUser().then(
    () => {
      if (cancelled) return;
      if (!getFirebaseAuth().currentUser) {
        onNext(null);
        return;
      }
      const ref = doc(getDb(), ridesCol, rideId);
      innerUnsub = onSnapshot(
        ref,
        (snap) => {
          try {
            if (!snap.exists()) {
              onNext(null);
              return;
            }
            onNext(rideFromFirestore(snap.id, snap.data() as FirestoreRide));
          } catch (err) {
            reportFirestoreError("subscribeRide/snapshot", err);
            onNext(null);
          }
        },
        (err) => {
          reportFirestoreError("subscribeRide", err);
          onError?.(err);
        },
      );
    },
    (err) => {
      reportFirestoreError("subscribeRide/auth", err);
      onNext(null);
      onError?.(err instanceof Error ? err : new Error("Firebase auth not ready"));
    },
  );

  return () => {
    cancelled = true;
    innerUnsub?.();
  };
}

/** Recent completed rides (read-only lists / history). Uses existing composite index: status + departureTime. */
export function subscribeCompletedRides(
  maxDocs: number,
  onNext: (rides: Ride[]) => void,
  onError?: (e: Error) => void,
): Unsubscribe {
  let innerUnsub: Unsubscribe | null = null;
  let cancelled = false;

  // Ensure Firebase auth is ready before starting the query; otherwise Firestore rules
  // evaluate with request.auth == null and the listener fails permanently.
  void waitForFirebaseUser().then(
    () => {
      if (cancelled) return;
      const cap = Math.min(100, Math.max(1, Math.floor(maxDocs)));
      let q;
      try {
        q = query(
          collection(getDb(), ridesCol),
          where("status", "==", "completed"),
          orderBy("departureTime", "desc"),
          limit(cap),
        );
      } catch (err) {
        reportFirestoreError("subscribeCompletedRides/buildQuery", err);
        onNext([]);
        return;
      }

      innerUnsub = onSnapshot(
        q,
        (snap) => {
          try {
            onNext(snap.docs.map((d) => rideFromFirestore(d.id, d.data() as FirestoreRide)));
          } catch (err) {
            reportFirestoreError("subscribeCompletedRides/snapshot", err);
            onNext([]);
          }
        },
        (err) => {
          reportFirestoreError("subscribeCompletedRides", err);
          onError?.(err);
        },
      );
    },
    (err) => {
      reportFirestoreError("subscribeCompletedRides/auth", err);
      onNext([]);
      onError?.(err instanceof Error ? err : new Error("Firebase auth not ready"));
    },
  );

  return () => {
    cancelled = true;
    innerUnsub?.();
  };
}

export function subscribeActiveRides(onNext: (rides: Ride[]) => void, onError?: (e: Error) => void): Unsubscribe {
  let innerUnsub: Unsubscribe | null = null;
  let cancelled = false;

  void waitForFirebaseUser().then(
    () => {
      if (cancelled) return;
      let q;
      try {
        q = query(
          collection(getDb(), ridesCol),
          where("status", "==", "active"),
          orderBy("departureTime"),
        );
      } catch (err) {
        reportFirestoreError("subscribeActiveRides/buildQuery", err);
        onNext([]);
        return;
      }

      innerUnsub = onSnapshot(
        q,
        (snap) => {
          try {
            const t = Date.now();
            const list = snap.docs
              .map((d) => rideFromFirestore(d.id, d.data() as FirestoreRide))
              .filter((r) => new Date(r.departureTime).getTime() > t);
            onNext(list);
          } catch (err) {
            reportFirestoreError("subscribeActiveRides/snapshot", err);
            onNext([]);
          }
        },
        (err) => {
          reportFirestoreError("subscribeActiveRides", err);
          onError?.(err);
        },
      );
    },
    (err) => {
      reportFirestoreError("subscribeActiveRides/auth", err);
      onNext([]);
      onError?.(err instanceof Error ? err : new Error("Firebase auth not ready"));
    },
  );

  return () => {
    cancelled = true;
    innerUnsub?.();
  };
}

/** @deprecated use subscribeActiveRides */
export const subscribePublishedRides = subscribeActiveRides;

export function subscribeDriverRides(
  driverId: string,
  onNext: (rides: Ride[]) => void,
  onError?: (e: Error) => void,
): Unsubscribe {
  let q;
  try {
    q = query(
      collection(getDb(), ridesCol),
      where("driverId", "==", driverId),
      orderBy("createdAt", "desc"),
    );
  } catch (err) {
    reportFirestoreError("subscribeDriverRides/buildQuery", err);
    onNext([]);
    return () => {};
  }

  return onSnapshot(
    q,
    (snap) => {
      try {
        onNext(snap.docs.map((d) => rideFromFirestore(d.id, d.data() as FirestoreRide)));
      } catch (err) {
        reportFirestoreError("subscribeDriverRides/snapshot", err);
        onNext([]);
      }
    },
    (err) => {
      reportFirestoreError("subscribeDriverRides", err);
      onError?.(err);
    },
  );
}

export interface CreateRideInput {
  from: string;
  to: string;
  departureTime: string;
  seats: number;
  price: number;
  vehicle?: string;
  notes?: string;
  driverId: string;
  driverName: string;
  vehicleType?: string;
  vehicleName?: string;
  vehicleModel?: string;
  vehicleNumber?: string;
  isAC?: boolean;
  pickupPoints?: string[];
}

export async function createRide(input: CreateRideInput): Promise<string> {
  if (!input.from?.trim() || !input.to?.trim() || !input.departureTime) {
    throw new Error("From, to, and departure time are required.");
  }
  const dep = new Date(input.departureTime);
  if (Number.isNaN(dep.getTime()) || dep.getTime() <= Date.now()) {
    throw new Error("Departure must be a valid future date and time.");
  }

  const seatsN = Math.min(8, Math.max(1, Number(input.seats) || 1));
  const priceN = Math.max(0, Number(input.price) || 0);
  const rideRef = doc(collection(getDb(), ridesCol));
  const firebaseUid = getFirebaseAuth().currentUser?.uid ?? "";
  if (!firebaseUid) {
    throw new Error("Not connected to Firebase yet. Please wait a moment and try again.");
  }
  if (import.meta.env.DEV) {
    // Debug-only: helps confirm auth.uid alignment with driverId in rules.
    console.debug("[createRide] Firebase UID:", firebaseUid);
  }

  const payload: Omit<FirestoreRide, "departureTime" | "createdAt" | "updatedAt"> & {
    departureTime: Timestamp;
    createdAt: ReturnType<typeof serverTimestamp>;
    updatedAt: ReturnType<typeof serverTimestamp>;
  } = {
    rideId: rideRef.id,
    driverId: firebaseUid,
    driverName: input.driverName.trim(),
    from: input.from.trim(),
    to: input.to.trim(),
    departureTime: Timestamp.fromDate(dep),
    seats: seatsN,
    seatsAvailable: seatsN,
    price: priceN,
    status: "active",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (import.meta.env.DEV) {
    console.debug("[createRide] payload", payload);
  }

  try {
    await setDoc(rideRef, payload);
    return rideRef.id;
  } catch (err) {
    reportFirestoreError("createRide", err, "Could not publish ride. Please try again.");
    throw err instanceof Error ? err : new Error("Could not publish ride.");
  }
}

export async function cancelRide(rideId: string, driverId: string): Promise<void> {
  try {
    const ref = doc(getDb(), ridesCol, rideId);
    const snap = await getDoc(ref);
    if (!snap.exists()) throw new Error("Ride not found");
    const ride = snap.data() as FirestoreRide;
    if (String(ride.driverId ?? "") !== driverId) throw new Error("Forbidden");
    await updateDoc(ref, {
      status: "cancelled" as FirestoreRideStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    if (err instanceof Error && (err.message === "Ride not found" || err.message === "Forbidden")) throw err;
    reportFirestoreError("cancelRide", err, "Could not cancel ride. Please try again.");
    throw err instanceof Error ? err : new Error("Could not cancel ride.");
  }
}

export async function expireStaleActiveRides(): Promise<number> {
  try {
    // Only run once Firebase auth is ready, otherwise rules reject the read.
    await waitForFirebaseUser().catch(() => null);
    if (!getFirebaseAuth().currentUser) return 0;
    const now = Timestamp.now();
    const q = query(collection(getDb(), ridesCol), where("status", "==", "active"));
    const snap = await getDocs(q);
    let n = 0;
    for (const d of snap.docs) {
      const ride = d.data() as FirestoreRide;
      if (ride.departureTime instanceof Timestamp && ride.departureTime.toMillis() <= now.toMillis()) {
        await updateDoc(d.ref, { status: "completed" as FirestoreRideStatus, updatedAt: serverTimestamp() });
        n += 1;
      }
    }
    return n;
  } catch (err) {
    reportFirestoreError("expireStaleActiveRides", err);
    return 0;
  }
}

/** @deprecated use expireStaleActiveRides */
export const expireStalePublishedRides = expireStaleActiveRides;
