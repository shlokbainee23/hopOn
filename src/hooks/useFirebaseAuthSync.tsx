import { signInWithCustomToken } from "firebase/auth";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  getFirebaseAuth,
  isFirebaseWebConfigPlausible,
  firebaseWebConfigHint,
  safeFirebaseSignOut,
  waitForFirebaseAuthReady,
} from "@/services/firebase";
import { ApiPaths } from "@/constants/apiRoutes";
import { fetchApi } from "@/lib/apiClient";
import { getFirebaseMessage } from "@/utils/errors";

const BACKEND_AUTH_ENABLED = import.meta.env.VITE_FIREBASE_AUTH_BACKEND === "true";

function logDev(message: string) {
  if (import.meta.env.DEV) {
    console.info("[FirebaseAuthSync]", message);
  }
}

class NonRetryableAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NonRetryableAuthError";
  }
}

async function fetchFirebaseCustomToken(accessToken: string, signal: AbortSignal): Promise<string> {
  if (!accessToken) {
    throw new Error("Not signed in — no Supabase session token.");
  }

  logDev(`POST ${ApiPaths.firebaseCustomToken} (resolved via api client)`);

  const res = await fetchApi(
    ApiPaths.firebaseCustomToken,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      signal,
    },
    { maxAttempts: 4 },
  );
  logDev(`Custom-token response: ${res.status}`);

  const data = (await res.json().catch(() => ({}))) as { token?: string; error?: string };

  if (res.ok && data.token) return data.token;

  if (res.status === 401) {
    throw new NonRetryableAuthError(
      data.error || "Unauthorized — Supabase session was rejected by the gateway.",
    );
  }

  throw new Error(data.error || `Server error ${res.status}`);
}

/**
 * Links Supabase user → Firebase Auth (custom token from gateway) so Firestore rules see request.auth.uid == Supabase user id.
 */
export function useFirebaseAuthSync() {
  const { session, user, loading: authLoading } = useAuth();

  const [firebaseReady, setFirebaseReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);

  const lastLinkedUserId = useRef<string | null>(null);
  const lastSuccessfulAccessToken = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const syncRequestId = useRef(0);

  const retryFirebaseSync = useCallback(() => {
    logDev("manual retry requested");
    abortRef.current?.abort();
    setError(null);
    setFirebaseReady(false);
    lastLinkedUserId.current = null;
    lastSuccessfulAccessToken.current = null;
    setRetryNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    if (authLoading) {
      logDev("waiting for Supabase auth session restore");
      return;
    }

    if (!session || !user) {
      abortRef.current?.abort();
      abortRef.current = null;
      lastLinkedUserId.current = null;
      lastSuccessfulAccessToken.current = null;
      syncRequestId.current += 1;
      logDev("no session/user; resetting Firebase sync");
      safeFirebaseSignOut();
      setFirebaseReady(false);
      setError(null);
      return;
    }

    if (!BACKEND_AUTH_ENABLED) {
      setError("Set VITE_FIREBASE_AUTH_BACKEND=true in .env");
      setFirebaseReady(false);
      return;
    }

    if (!isFirebaseWebConfigPlausible()) {
      setError(firebaseWebConfigHint());
      setFirebaseReady(false);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const requestId = ++syncRequestId.current;

    const isStale = () => controller.signal.aborted || requestId !== syncRequestId.current;

    (async () => {
      try {
        logDev(`sync start user=${user.id}`);
        setError(null);
        setFirebaseReady(false);

        logDev("waiting for Firebase auth readiness");
        await waitForFirebaseAuthReady();
        if (isStale()) return;

        // If Firebase is already linked, ensure UI reflects it immediately.
        if (getFirebaseAuth().currentUser?.uid === user.id) {
          lastLinkedUserId.current = user.id;
          lastSuccessfulAccessToken.current = session.access_token ?? null;
          logDev(`already linked to Firebase uid=${user.id}`);
          setError(null);
          setFirebaseReady(true);
          return;
        }

        const accessToken = session.access_token;
        if (!accessToken) {
          // Session exists but no token — treat as not ready, but don't spam network or errors.
          logDev("session restored but access token is not ready yet");
          setError(null);
          setFirebaseReady(false);
          return;
        }

        // If we already successfully linked for this token, nothing to do.
        if (lastSuccessfulAccessToken.current === accessToken) {
          logDev("token already linked; marking ready");
          setError(null);
          setFirebaseReady(true);
          return;
        }

        // Basic sanity check: Supabase access tokens are JWTs.
        if (accessToken.split(".").length !== 3) {
          throw new NonRetryableAuthError("Invalid session token format.");
        }

        if (
          lastLinkedUserId.current === user.id &&
          getFirebaseAuth().currentUser?.uid === user.id
        ) {
          logDev(`linked user cache hit uid=${user.id}`);
          setError(null);
          setFirebaseReady(true);
          return;
        }

        try {
          logDev("token restore (gateway retries transient failures)");
          const firebaseToken = await fetchFirebaseCustomToken(accessToken, controller.signal);
          if (isStale()) return;

          logDev("Signing in to Firebase with custom token…");
          const cred = await signInWithCustomToken(getFirebaseAuth(), firebaseToken);
          if (isStale()) return;

          const fbUid = cred.user?.uid || getFirebaseAuth().currentUser?.uid || "";
          if (!fbUid) throw new Error("Firebase login failed");
          if (fbUid !== user.id) throw new Error("Firebase UID mismatch");

          logDev(`Firebase UID linked: ${fbUid}`);
        } catch (e) {
          if (isStale()) return;
          throw e;
        }

        lastLinkedUserId.current = user.id;
        lastSuccessfulAccessToken.current = accessToken;
        logDev(`sync success uid=${user.id}`);
        setError(null);
        setFirebaseReady(true);
      } catch (err) {
        if (isStale()) return;
        logDev(`sync error: ${getFirebaseMessage(err)}`);
        setError(getFirebaseMessage(err));
        setFirebaseReady(false);
      }
    })();

    return () => {
      controller.abort();
    };
  }, [authLoading, session, user, retryNonce]);

  return {
    firebaseReady,
    firebaseError: error,
    retryFirebaseSync,
  };
}
