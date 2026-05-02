/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  readonly VITE_FIREBASE_API_KEY: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN: string;
  readonly VITE_FIREBASE_PROJECT_ID: string;
  readonly VITE_FIREBASE_STORAGE_BUCKET: string;
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID: string;
  readonly VITE_FIREBASE_APP_ID: string;
  readonly VITE_PUSHER_KEY: string;
  readonly VITE_PUSHER_CLUSTER: string;
  /** Render / gateway origin — required on Vercel (no trailing slash). Empty in dev → Vite `/api` proxy. */
  readonly VITE_API_URL?: string;
  /** @deprecated Use VITE_API_URL */
  readonly VITE_PUSHER_GATEWAY_URL?: string;
  /** Use POST /api/auth/firebase-custom-token (Firebase Admin on gateway) — production default */
  readonly VITE_FIREBASE_AUTH_BACKEND?: string;
  /** @deprecated Use VITE_API_URL */
  readonly VITE_API_GATEWAY_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
