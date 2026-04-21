import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, onAuthStateChanged, signOut as firebaseSignOut, type Auth, type User } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;
let authReadyPromise: Promise<void> | undefined;

function logDev(message: string) {
  if (import.meta.env.DEV) {
    console.info("[firebase]", message);
  }
}

/** Web app config from Firebase Console (not the service account JSON). */
export function isFirebaseWebConfigPlausible(): boolean {
  const apiKey = String(import.meta.env.VITE_FIREBASE_API_KEY ?? "").trim();
  const appId = String(import.meta.env.VITE_FIREBASE_APP_ID ?? "").trim();
  if (!apiKey || !appId) return false;
  if (/paste|your[_-]?api|changeme|example|xxxxxxxx/i.test(apiKey)) return false;
  // Real keys are long; placeholders are usually short or sentences
  if (apiKey.length < 30) return false;
  return true;
}

export function firebaseWebConfigHint(): string {
  const pid = String(import.meta.env.VITE_FIREBASE_PROJECT_ID ?? "").trim() || "your Firebase project";
  return (
    `Open Firebase Console → Project ${pid} → Project settings (gear) → Your apps → Web app. ` +
    "Copy apiKey, messagingSenderId, and appId into .env as VITE_FIREBASE_* (see .env.example). " +
    "Restart npm run dev after saving. Do not use the service account JSON as the API key."
  );
}

export function getFirebaseApp(): FirebaseApp {
  if (!app) {
    if (!isFirebaseWebConfigPlausible()) {
      throw new Error(`Firebase web config is missing or still has placeholders. ${firebaseWebConfigHint()}`);
    }
    logDev("init start");
    app =
      getApps().length > 0
        ? getApp()
        : initializeApp({
            apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
            authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
            projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
            storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
            messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
            appId: import.meta.env.VITE_FIREBASE_APP_ID,
          });
    logDev("init end");
  }
  return app;
}

export function getFirebaseAuth(): Auth {
  if (!auth) {
    auth = getAuth(getFirebaseApp());
    logDev("auth instance ready");
  }
  return auth;
}

export async function waitForFirebaseAuthReady(): Promise<void> {
  if (!authReadyPromise) {
    const a = getFirebaseAuth();
    logDev("auth ready wait start");
    authReadyPromise = new Promise<void>((resolve, reject) => {
      const unsub = onAuthStateChanged(
        a,
        (user) => {
          logDev(`auth state received: ${user?.uid ?? "signed-out"}`);
          unsub();
          resolve();
        },
        (err) => {
          unsub();
          reject(err instanceof Error ? err : new Error("Firebase auth readiness error"));
        },
      );
    });
  }

  await authReadyPromise;
}

export async function waitForFirebaseUser(timeoutMs = 15_000): Promise<User> {
  await waitForFirebaseAuthReady();
  const a = getFirebaseAuth();
  if (a.currentUser) return a.currentUser;

  return await new Promise<User>((resolve, reject) => {
    const t = window.setTimeout(() => {
      unsub();
      reject(new Error("Firebase auth not ready"));
    }, Math.max(0, timeoutMs));

    const unsub = onAuthStateChanged(
      a,
      (u) => {
        if (!u) return;
        window.clearTimeout(t);
        unsub();
        resolve(u);
      },
      (err) => {
        window.clearTimeout(t);
        unsub();
        reject(err instanceof Error ? err : new Error("Firebase auth error"));
      },
    );
  });
}

/** Avoid throwing when web .env still has placeholders (e.g. after sign-out cleanup). */
export function safeFirebaseSignOut(): void {
  try {
    logDev("sign out");
    void firebaseSignOut(getFirebaseAuth()).catch(() => {});
  } catch {
    /* Web config invalid or app not initialized */
  }
}

export function getDb(): Firestore {
  if (!db) db = getFirestore(getFirebaseApp());
  return db;
}
