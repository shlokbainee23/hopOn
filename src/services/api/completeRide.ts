import { ApiPaths } from "@/constants/apiRoutes";
import { fetchApi } from "@/lib/apiClient";
import { getAccessToken } from "@/lib/supabase";

/**
 * Marks a ride as completed (driver-only). Server validates driverId and idempotency.
 * PATCH /api/rides/:id/complete — HopOn gateway (dev: Vite proxy).
 */
export async function completeRide(rideId: string): Promise<void> {
  const token = await getAccessToken();
  if (!token) throw new Error("Sign in required.");

  const res = await fetchApi(
    ApiPaths.rideComplete(rideId),
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    },
    { maxAttempts: 4 },
  );

  const body = (await res.json().catch(() => ({}))) as { error?: string };

  if (res.status === 401) throw new Error(body.error ?? "Unauthorized");
  if (res.status === 403) throw new Error(body.error ?? "Only the driver can complete this ride.");
  if (res.status === 404) throw new Error(body.error ?? "Ride not found.");
  if (res.status === 409) throw new Error(body.error ?? "Ride already completed.");
  if (res.status === 400) throw new Error(body.error ?? "Cannot complete this ride.");
  if (!res.ok) throw new Error(body.error ?? `Could not complete ride (${res.status}).`);
}
