import { ApiPaths } from "@/constants/apiRoutes";
import { fetchApi } from "@/lib/apiClient";
import { getAccessToken } from "@/lib/supabase";

export type MiniProfileResponse = {
  name: string;
  email: string;
  completedRides: number;
  lastActiveAt: string | null;
};

export async function fetchMiniProfile(userId: string): Promise<MiniProfileResponse> {
  const token = await getAccessToken();
  if (!token) throw new Error("Sign in required.");

  const res = await fetchApi(
    ApiPaths.userProfile(userId),
    {
      headers: { Authorization: `Bearer ${token}` },
    },
    { maxAttempts: 4 },
  );

  const body = (await res.json().catch(() => ({}))) as Partial<MiniProfileResponse> & { error?: string };

  if (res.status === 401) throw new Error(body.error ?? "Unauthorized");
  if (!res.ok) throw new Error(body.error ?? `Could not load profile (${res.status}).`);

  return {
    name: typeof body.name === "string" && body.name.trim() ? body.name.trim() : "HopOn member",
    email: typeof body.email === "string" ? body.email : "",
    completedRides: typeof body.completedRides === "number" ? body.completedRides : 0,
    lastActiveAt: typeof body.lastActiveAt === "string" ? body.lastActiveAt : null,
  };
}
