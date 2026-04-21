import { FirebaseError } from "firebase/app";

export function getFirebaseMessage(err: unknown): string {
  if (err instanceof FirebaseError) {
    switch (err.code) {
      case "auth/configuration-not-found":
        return (
          "Firebase Authentication is not turned on for this project. Open Firebase Console → Authentication → " +
          "Get started (enable it). No sign-in providers are required for custom tokens—just enable the service. " +
          "Then refresh the app."
        );
      case "auth/api-key-not-valid":
        return (
          "Invalid Firebase web API key. Use Project settings → Your apps → Web app config in .env (VITE_FIREBASE_API_KEY), not the service account JSON."
        );
      case "permission-denied":
        return "You do not have permission to do that. Check Firestore rules and Firebase + Supabase gateway setup.";
      case "unavailable":
        return "Network issue — please try again.";
      case "failed-precondition":
        return "This action could not be completed. You may need a Firestore index (see firestore.indexes.json).";
      case "not-found":
        return "The requested item was not found.";
      default:
        return err.message || "Something went wrong with the database.";
    }
  }
  if (err instanceof Error) return err.message;
  return "Something went wrong.";
}

export async function pusherBroadcast(
  getToken: () => Promise<string | null>,
  body: { channel: string; event: string; data?: unknown },
): Promise<void> {
  const token = await getToken();
  if (!token) throw new Error("Not signed in");
  const base = import.meta.env.VITE_PUSHER_GATEWAY_URL || "";
  const url = `${base || ""}/api/pusher/broadcast`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const j = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(j.error || `Pusher broadcast failed (${res.status})`);
  }
}
