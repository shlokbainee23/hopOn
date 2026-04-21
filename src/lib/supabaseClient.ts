import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL?.trim() ?? "";
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? "";

// IMPORTANT: Also restrict signups server-side in Supabase dashboard:
// Authentication → Hooks → Add a signup hook that rejects non @vnrvjiet.in emails
// This is the server-side enforcement. Client-side check is in Login.tsx / Register.tsx

export const supabase = createClient(url, anon);
