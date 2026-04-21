import type { User } from "@supabase/supabase-js";

export function displayNameFromSupabaseUser(user: User | null | undefined): string {
  if (!user) return "Student";
  const meta = user.user_metadata ?? {};
  const full =
    typeof meta.full_name === "string" && meta.full_name.trim()
      ? meta.full_name.trim()
      : typeof meta.name === "string" && meta.name.trim()
        ? meta.name.trim()
        : "";
  if (full) return full;
  return "Student";
}

export function userInitialFromSupabase(user: User | null | undefined): string {
  const name = displayNameFromSupabaseUser(user);
  if (name !== "Student" && name.length > 0) return name[0]!.toUpperCase();
  const email = user?.email ?? "";
  return (email[0] || "?").toUpperCase();
}
