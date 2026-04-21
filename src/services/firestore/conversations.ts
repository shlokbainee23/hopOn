import { addDoc, collection, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { getDb } from "@/services/firebase";
import type { FirestoreConversation, FirestoreMessage } from "@/types";
import { reportFirestoreError } from "@/utils/firestoreErrors";

const conversationsCol = "conversations";
const messagesCol = "messages";

/** Creates conversation doc (id = bookingId) and first system message after driver accepts. */
export async function createConversationForConfirmedBooking(input: {
  bookingId: string;
  rideId: string;
  driverId: string;
  driverName: string;
  passengerId: string;
  passengerName: string;
}): Promise<void> {
  const db = getDb();
  const { bookingId, rideId, driverId, driverName, passengerId, passengerName } = input;
  const convRef = doc(db, conversationsCol, bookingId);

  try {
    await setDoc(convRef, {
      conversationId: bookingId,
      bookingId,
      rideId,
      driverId,
      driverName,
      passengerId,
      passengerName,
      lastMessage: "Ride confirmed! You can now chat.",
      lastMessageAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    } satisfies Omit<FirestoreConversation, "lastMessageAt" | "createdAt" | "updatedAt"> & {
      lastMessageAt: ReturnType<typeof serverTimestamp>;
      createdAt: ReturnType<typeof serverTimestamp>;
      updatedAt: ReturnType<typeof serverTimestamp>;
    });

    await addDoc(collection(db, messagesCol), {
      conversationId: bookingId,
      senderId: "system",
      senderName: "HopOn",
      text: `🎉 Booking confirmed! ${driverName} and ${passengerName} can now chat here.`,
      createdAt: serverTimestamp(),
    } satisfies Omit<FirestoreMessage, "createdAt"> & { createdAt: ReturnType<typeof serverTimestamp> });
  } catch (err) {
    reportFirestoreError("createConversationForConfirmedBooking", err, "Could not start chat.");
    throw err instanceof Error ? err : new Error("Could not start chat.");
  }
}
