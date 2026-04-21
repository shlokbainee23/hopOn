import type { User } from "@supabase/supabase-js";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { getDb } from "@/services/firebase";
import type { FirestoreUser, UserRole } from "@/types";
import { reportFirestoreError } from "@/utils/firestoreErrors";

const usersCol = "users";

/** Supabase metadata only — never use email/local-part as `users.name` (UI uses real names). */
function displayNameFromUser(u: User): string {
  const meta = u.user_metadata ?? {};
  const full =
    typeof meta.full_name === "string" && meta.full_name.trim()
      ? meta.full_name.trim()
      : typeof meta.name === "string" && meta.name.trim()
        ? meta.name.trim()
        : "";
  return full;
}

function avatarFromUser(u: User): string {
  const meta = u.user_metadata ?? {};
  return typeof meta.avatar_url === "string" ? meta.avatar_url : "";
}

export async function ensureUserProfile(supabaseUser: User, role: UserRole = "passenger"): Promise<void> {
  const uid = supabaseUser.id;
  const ref = doc(getDb(), usersCol, uid);

  try {
    const snap = await getDoc(ref);
    const email = (supabaseUser.email ?? "").toLowerCase();
    const nameFromAuth = displayNameFromUser(supabaseUser);

    if (!snap.exists()) {
      const payload: Omit<FirestoreUser, "createdAt" | "updatedAt"> & {
        createdAt: ReturnType<typeof serverTimestamp>;
        updatedAt: ReturnType<typeof serverTimestamp>;
      } = {
        userId: uid,
        name: nameFromAuth || "",
        email,
        role,
        avatar: avatarFromUser(supabaseUser),
        walletBalance: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(ref, payload);
      return;
    }

    await setDoc(
      ref,
      {
        ...(nameFromAuth ? { name: nameFromAuth } : {}),
        email,
        avatar: avatarFromUser(supabaseUser),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  } catch (err) {
    reportFirestoreError("ensureUserProfile", err, "Could not sync profile.");
    throw err instanceof Error ? err : new Error("Could not sync profile.");
  }
}

export async function updateUserRole(uid: string, role: UserRole): Promise<void> {
  try {
    const ref = doc(getDb(), usersCol, uid);
    await setDoc(ref, { role, updatedAt: serverTimestamp() }, { merge: true });
  } catch (err) {
    reportFirestoreError("updateUserRole", err, "Could not update role.");
    throw err instanceof Error ? err : new Error("Could not update role.");
  }
}

export async function updateUserProfileFields(
  uid: string,
  patch: { role?: UserRole; phone?: string },
): Promise<void> {
  try {
    const ref = doc(getDb(), usersCol, uid);
    const next: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.role !== undefined) next.role = patch.role;
    if (patch.phone !== undefined) next.phone = patch.phone;
    await setDoc(ref, next, { merge: true });
  } catch (err) {
    reportFirestoreError("updateUserProfileFields", err, "Could not save profile.");
    throw err instanceof Error ? err : new Error("Could not save profile.");
  }
}
