import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AuthProvider } from "@/context/AuthContext";
import { ThemedToaster } from "@/components/ThemedToaster";
import { ensureDarkMode } from "@/theme/hoponTheme";
import App from "./App";
import "./index.css";
import "./styles/globals.css";

ensureDarkMode();

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnon = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

function DevMissingEnv() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-8">
      <div className="max-w-lg space-y-4 text-center">
        <h1 className="font-sans text-3xl font-semibold text-brand-500">HOP ON</h1>
        <p className="hopon-body-sm hopon-text-secondary">
          Add Supabase URL and anon key so the app can load. Copy <code className="text-brand-400">.env.example</code>{" "}
          to <code className="text-brand-400">.env</code> and set{" "}
          <code className="text-brand-400">VITE_SUPABASE_URL</code> and{" "}
          <code className="text-brand-400">VITE_SUPABASE_ANON_KEY</code>, then refresh.
        </p>
        <p className="hopon-body-sm hopon-text-muted">
          Add Firebase <strong>Web</strong> config for Firestore. Deploy the gateway on Render and set{" "}
          <code className="text-zinc-400">VITE_API_URL</code> on Vercel (leave empty locally — Vite proxies{" "}
          <code className="text-zinc-400">/api</code>).
        </p>
      </div>
    </div>
  );
}

const root = createRoot(document.getElementById("root")!);

if (!supabaseUrl || !supabaseAnon) {
  if (import.meta.env.DEV) {
    root.render(
      <StrictMode>
        <DevMissingEnv />
      </StrictMode>,
    );
  } else {
    throw new Error("Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY");
  }
} else {
  root.render(
    <StrictMode>
      <AuthProvider>
        <App />
        <ThemedToaster />
      </AuthProvider>
    </StrictMode>,
  );
}
