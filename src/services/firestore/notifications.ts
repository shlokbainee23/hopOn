import {
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import { getDb, waitForFirebaseUser } from "@/services/firebase";
import type { AppNotification, FirestoreNotification, NotificationType } from "@/types";
import { reportFirestoreError } from "@/utils/firestoreErrors";

const col = "notifications";

const TYPE_ALIASES: Record<string, NotificationType> = {
  "booking-request": "booking_request",
  booking_request: "booking_request",
  "booking-accepted": "booking_confirmed",
  booking_confirmed: "booking_confirmed",
  "booking-rejected": "booking_rejected",
  booking_rejected: "booking_rejected",
  "booking-cancelled": "ride_cancelled",
  ride_cancelled: "ride_cancelled",
};

function coerceNotificationType(t: string): NotificationType {
  return TYPE_ALIASES[t] ?? "booking_request";
}

export async function createNotification(input: {
  userId: string;
  type: string;
  title: string;
  message: string;
  relatedRideId?: string;
  relatedBookingId?: string;
  conversationId?: string;
}): Promise<string> {
  try {
    const ref = await addDoc(collection(getDb(), col), {
      userId: input.userId,
      type: coerceNotificationType(input.type),
      title: input.title,
      message: input.message,
      read: false,
      ...(input.relatedRideId ? { relatedRideId: input.relatedRideId } : {}),
      ...(input.relatedBookingId ? { relatedBookingId: input.relatedBookingId } : {}),
      ...(input.conversationId ? { conversationId: input.conversationId } : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    } satisfies Omit<FirestoreNotification, "createdAt" | "updatedAt"> & {
      createdAt: ReturnType<typeof serverTimestamp>;
      updatedAt: ReturnType<typeof serverTimestamp>;
    });
    return ref.id;
  } catch (err) {
    reportFirestoreError("createNotification", err, "Could not send notification.");
    throw err instanceof Error ? err : new Error("Could not create notification.");
  }
}

export function subscribeMyNotifications(
  userId: string,
  onNext: (items: AppNotification[]) => void,
  onError?: (e: Error) => void,
): Unsubscribe {
  let innerUnsub: Unsubscribe | null = null;
  let cancelled = false;

  void waitForFirebaseUser().then(
    () => {
      if (cancelled) return;
      let q;
      try {
        q = query(
          collection(getDb(), col),
          where("userId", "==", userId),
          orderBy("createdAt", "desc"),
          limit(50),
        );
      } catch (err) {
        reportFirestoreError("subscribeMyNotifications/buildQuery", err);
        onNext([]);
        return;
      }

      innerUnsub = onSnapshot(
        q,
        (snap) => {
          try {
            const list: AppNotification[] = snap.docs.map((d) => {
              const x = d.data() as FirestoreNotification & { isRead?: boolean };
              const readFlag = typeof x.read === "boolean" ? x.read : Boolean(x.isRead);
              const created =
                x.createdAt && typeof (x.createdAt as { toDate?: () => Date }).toDate === "function"
                  ? (x.createdAt as { toDate: () => Date }).toDate().toISOString()
                  : new Date().toISOString();
              return {
                id: d.id,
                type: x.type,
                title: x.title,
                message: x.message,
                isRead: readFlag,
                relatedRideId: x.relatedRideId,
                relatedBookingId: x.relatedBookingId,
                conversationId: x.conversationId,
                createdAt: created,
              };
            });
            onNext(list);
          } catch (err) {
            reportFirestoreError("subscribeMyNotifications/snapshot", err);
            onNext([]);
          }
        },
        (err) => {
          reportFirestoreError("subscribeMyNotifications", err);
          onError?.(err);
        },
      );
    },
    (err) => {
      reportFirestoreError("subscribeMyNotifications/auth", err);
      onNext([]);
      onError?.(err instanceof Error ? err : new Error("Firebase auth not ready"));
    },
  );

  return () => {
    cancelled = true;
    innerUnsub?.();
  };
}

export async function markNotificationsRead(ids: string[]): Promise<void> {
  try {
    await Promise.all(
      ids.map((id) =>
        updateDoc(doc(getDb(), col, id), { read: true, updatedAt: serverTimestamp() }),
      ),
    );
  } catch (err) {
    reportFirestoreError("markNotificationsRead", err, "Could not update notifications.");
    throw err instanceof Error ? err : new Error("Could not update notifications.");
  }
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  try {
    await updateDoc(doc(getDb(), col, notificationId), {
      read: true,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    reportFirestoreError("markNotificationRead", err, "Could not update notification.");
    throw err instanceof Error ? err : new Error("Could not update notification.");
  }
}
