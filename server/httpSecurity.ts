import helmet from "helmet";
import type { Express } from "express";

/**
 * CSP for JSON API responses. Browsers enforce this only for the *fetched resource*;
 * your Vercel SPA document CSP lives in vercel.json (that is what gates Firebase / Supabase in the UI).
 *
 * We avoid a bare `default-src 'none'` without explicit resource types — that pattern is often
 * copied from API templates and confused with document CSP. Here `default-src 'none'` is paired
 * with explicit `connect-src` so health checks / tools that open API URLs see a deliberate policy.
 */
const API_CONNECT_SOURCES = [
  "'self'",
  "https://*.supabase.co",
  "wss://*.supabase.co",
  "https://*.googleapis.com",
  "https://www.googleapis.com",
  "https://securetoken.googleapis.com",
  "https://identitytoolkit.googleapis.com",
  "https://firestore.googleapis.com",
  "https://firebasestorage.googleapis.com",
  "https://*.gstatic.com",
  "https://www.gstatic.com",
  "https://apis.google.com",
  "https://*.firebaseio.com",
  "wss://*.firebaseio.com",
  "https://*.cloudfunctions.net",
  "https://*.onrender.com",
  "https://*.pusher.com",
  "wss://*.pusher.com",
  "https://*.pusherapp.com",
  "wss://*.pusherapp.com",
] as const;

function extraConnectSourcesFromEnv(): string[] {
  const raw = process.env.GATEWAY_CSP_EXTRA_CONNECT_SRC?.trim();
  if (!raw) return [];
  return raw.split(",").map((s) => s.trim()).filter(Boolean);
}

export function applyGatewayHttpSecurity(app: Express): void {
  const connectSrc = [...API_CONNECT_SOURCES, ...extraConnectSourcesFromEnv()];

  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: false,
        directives: {
          defaultSrc: ["'none'"],
          scriptSrc: ["'none'"],
          styleSrc: ["'none'"],
          imgSrc: ["'none'"],
          fontSrc: ["'none'"],
          connectSrc,
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
          baseUri: ["'none'"],
          formAction: ["'none'"],
          upgradeInsecureRequests: [],
        },
      },
      crossOriginEmbedderPolicy: false,
      /** Firebase Auth popups communicate with the opener window. */
      crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
      /** Allow cross-origin consumers (Vercel SPA) to read non-CORP-blocked bodies; CORS still governs sharing. */
      crossOriginResourcePolicy: { policy: "cross-origin" },
      hsts:
        process.env.NODE_ENV === "production"
          ? { maxAge: 15_552_000, includeSubDomains: true, preload: false }
          : false,
    }),
  );
}
