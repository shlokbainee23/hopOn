/** Gateway paths — combine with {@link resolveApiUrl} / {@link fetchApi} from `@/lib/apiClient`. */

export const ApiPaths = {
  firebaseCustomToken: "/api/auth/firebase-custom-token",
  pusherBroadcast: "/api/pusher/broadcast",
  accountUpdateName: "/api/account/update-name",
  health: "/api/health",
  rideComplete: (rideId: string) => `/api/rides/${encodeURIComponent(rideId)}/complete`,
  userProfile: (userId: string) => `/api/users/${encodeURIComponent(userId)}`,
} as const;
