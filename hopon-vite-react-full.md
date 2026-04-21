# HopOn — stack notes (archived)

Earlier drafts of this document referenced another auth provider. The app now uses **Supabase** (`@supabase/supabase-js`) for sign-in and **Firebase** (Firestore + custom token from the gateway) for data.

Configure:

- **Browser:** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, Firebase `VITE_FIREBASE_*`, `VITE_FIREBASE_AUTH_BACKEND=true`
- **Gateway (`server/pusher-gateway.ts`):** `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `FIREBASE_SERVICE_ACCOUNT_JSON`, optional Pusher vars

See `.env.example` for the full list.
