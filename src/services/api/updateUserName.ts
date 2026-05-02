import { ApiPaths } from "@/constants/apiRoutes";
import { fetchApi } from "@/lib/apiClient";
import { getAccessToken } from "@/lib/supabase";

/** PATCH /api/account/update-name — persists display name to Firestore (gateway). */
export async function updateUserName(name: string): Promise<{ name: string }> {
  const token = await getAccessToken();
  if (!token) throw new Error("Sign in required.");

  const res = await fetchApi(
    ApiPaths.accountUpdateName,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: name.trim() }),
    },
    { maxAttempts: 4 },
  );

  const body = (await res.json().catch(() => ({}))) as { name?: string; error?: string };
  if (res.status === 401) throw new Error(body.error ?? "Unauthorized");
  if (!res.ok) throw new Error(body.error ?? `Could not save name (${res.status}).`);
  return { name: typeof body.name === "string" ? body.name : name.trim() };
}
