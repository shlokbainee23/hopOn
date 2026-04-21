import { doc, onSnapshot } from "firebase/firestore";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { getDb } from "@/services/firebase";
import { formatNameShort, initialFromName } from "@/utils/nameFormat";

type UserProfileContextValue = {
  /** Firestore `users/{uid}.name` */
  profileNameFromFirestore: string | null;
  /** Supabase user_metadata full_name / name */
  metadataName: string;
  /** Combined raw name (Firestore preferred) */
  rawName: string;
  /** "First L." for UI */
  displayNameShort: string;
  avatarLetter: string;
  profileLoading: boolean;
  /** True when logged in and no name in Firestore or metadata */
  needsDisplayName: boolean;
};

const UserProfileContext = createContext<UserProfileContextValue | null>(null);

export function UserProfileProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [profileNameFromFirestore, setProfileNameFromFirestore] = useState<string | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) {
      setProfileNameFromFirestore(null);
      setProfileLoading(false);
      return;
    }
    setProfileLoading(true);
    const ref = doc(getDb(), "users", user.id);
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (!snap.exists()) setProfileNameFromFirestore(null);
        else {
          const n = snap.data()?.name;
          setProfileNameFromFirestore(typeof n === "string" ? n : "");
        }
        setProfileLoading(false);
      },
      () => setProfileLoading(false),
    );
    return () => unsub();
  }, [user?.id]);

  const metadataName = useMemo(() => {
    const m = user?.user_metadata ?? {};
    const a = typeof m.full_name === "string" && m.full_name.trim() ? m.full_name.trim() : "";
    const b = typeof m.name === "string" && m.name.trim() ? m.name.trim() : "";
    return a || b;
  }, [user]);

  const rawName = (profileNameFromFirestore?.trim() || metadataName || "").trim();

  const displayNameShort = useMemo(() => {
    if (!rawName) return "";
    return formatNameShort(rawName);
  }, [rawName]);

  const avatarLetter = useMemo(() => initialFromName(rawName || displayNameShort || "?"), [rawName, displayNameShort]);

  const needsDisplayName = Boolean(user && !profileLoading && !rawName);

  const value = useMemo(
    () => ({
      profileNameFromFirestore,
      metadataName,
      rawName,
      displayNameShort,
      avatarLetter,
      profileLoading,
      needsDisplayName,
    }),
    [profileNameFromFirestore, metadataName, rawName, displayNameShort, avatarLetter, profileLoading, needsDisplayName],
  );

  return <UserProfileContext.Provider value={value}>{children}</UserProfileContext.Provider>;
}

export function useUserProfile(): UserProfileContextValue {
  const ctx = useContext(UserProfileContext);
  if (!ctx) {
    return {
      profileNameFromFirestore: null,
      metadataName: "",
      rawName: "",
      displayNameShort: "",
      avatarLetter: "?",
      profileLoading: true,
      needsDisplayName: false,
    };
  }
  return ctx;
}
