import "dotenv/config";
import cors from "cors";
import express from "express";
import { applyGatewayHttpSecurity } from "./httpSecurity";
import { createClient } from "@supabase/supabase-js";
import admin from "firebase-admin";
import Pusher from "pusher";

const PORT = Number(process.env.PORT ?? process.env.PUSHER_GATEWAY_PORT ?? 4000);

const supabaseUrl = process.env.SUPABASE_URL?.trim();
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

const supabaseAdmin =
  supabaseUrl && supabaseServiceKey
    ? createClient(supabaseUrl, supabaseServiceKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

const pusherConfigured =
  !!process.env.PUSHER_APP_ID &&
  !!process.env.PUSHER_KEY &&
  !!process.env.PUSHER_SECRET &&
  !!process.env.PUSHER_CLUSTER;

let pusher: Pusher | null = null;
if (pusherConfigured) {
  pusher = new Pusher({
    appId: process.env.PUSHER_APP_ID!,
    key: process.env.PUSHER_KEY!,
    secret: process.env.PUSHER_SECRET!,
    cluster: process.env.PUSHER_CLUSTER!,
    useTLS: true,
  });
}

function parseServiceAccountJson(): admin.ServiceAccount | null {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (!raw) {
    const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
    const privateKeyRaw = process.env.FIREBASE_PRIVATE_KEY;
    if (projectId && clientEmail && privateKeyRaw) {
      // Common .env formatting: store newlines as "\n"
      const privateKey = privateKeyRaw.replace(/\\n/g, "\n").trim();
      if (privateKey.includes("BEGIN PRIVATE KEY") && privateKey.includes("END PRIVATE KEY")) {
        return {
          projectId,
          clientEmail,
          privateKey,
        } as admin.ServiceAccount;
      }
    }
    return null;
  }

  const tryParse = (s: string): admin.ServiceAccount | null => {
    try {
      const obj = JSON.parse(s) as Record<string, unknown>;
      if (
        typeof obj.project_id === "string" &&
        typeof obj.client_email === "string" &&
        typeof obj.private_key === "string"
      ) {
        const pk = String(obj.private_key);
        // Support one-line JSON with "\n" escaped newlines.
        (obj as { private_key: string }).private_key = pk.replace(/\\n/g, "\n");
        return obj as admin.ServiceAccount;
      }
    } catch {
      /* invalid JSON */
    }
    return null;
  };

  let cred = tryParse(raw);
  if (!cred) {
    try {
      const decoded = Buffer.from(raw, "base64").toString("utf8");
      cred = tryParse(decoded);
    } catch {
      return null;
    }
  }
  return cred;
}

function initFirebaseAdminOnce(): boolean {
  if (admin.apps.length > 0) return true;
  const cred = parseServiceAccountJson();
  if (!cred) return false;
  try {
    admin.initializeApp({ credential: admin.credential.cert(cred) });
    return true;
  } catch {
    return false;
  }
}

const firebaseAdminOk = initFirebaseAdminOnce();

const app = express();
applyGatewayHttpSecurity(app);

/** Always allowed in production (merged with `ALLOWED_ORIGINS`). No wildcard — safe with `credentials: true`. */
const BUILTIN_FRONTEND_ORIGINS = [
  "https://hop-on-alpha.vercel.app",
  "https://hop-nfz2840w7-shlokbainee23s-projects.vercel.app",
] as const;

function buildAllowedOriginSet(): Set<string> {
  const fromEnv = (process.env.ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
  return new Set<string>([...BUILTIN_FRONTEND_ORIGINS, ...fromEnv]);
}

const allowedOriginSet = buildAllowedOriginSet();

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) {
        cb(null, true);
        return;
      }
      if (allowedOriginSet.has(origin)) {
        cb(null, true);
        return;
      }
      if (process.env.NODE_ENV !== "production") {
        cb(null, true);
        return;
      }
      cb(null, false);
    },
    credentials: true,
    methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Accept", "X-Requested-With"],
    optionsSuccessStatus: 204,
  }),
);
app.use(express.json({ limit: "256kb" }));

// Keep auth logs opt-in; the UI can make frequent requests and spam the console otherwise.
const DEBUG_AUTH = process.env.GATEWAY_DEBUG_AUTH === "1";

async function getUserIdFromRequest(req: express.Request): Promise<string | null> {
  if (!supabaseAdmin) return null;

  const authHeader = typeof req.headers.authorization === "string" ? req.headers.authorization : "";
  const hasBearer = authHeader.startsWith("Bearer ");
  if (DEBUG_AUTH) {
    process.stdout.write(
      `[gateway auth] Authorization: ${hasBearer ? "Bearer present" : "missing or not Bearer"}\n`,
    );
  }

  if (!hasBearer) return null;
  const token = authHeader.slice(7).trim();
  if (!token || token === "null" || token === "undefined") return null;
  // Avoid noisy Supabase errors (and useless network calls) when the frontend sends
  // a non-JWT placeholder like "Bearer [object Object]" or an empty-ish value.
  // A JWT should have 3 dot-separated segments.
  if (token.split(".").length !== 3) {
    if (DEBUG_AUTH) {
      process.stdout.write(`[gateway auth] Ignoring non-JWT Bearer token (len=${token.length}).\n`);
    }
    return null;
  }

  try {
    const {
      data: { user },
      error,
    } = await supabaseAdmin.auth.getUser(token);
    if (error || !user?.id) {
      if (DEBUG_AUTH) {
        // "Auth session missing!" is common when an invalid/expired token is supplied;
        // keep it low-signal in logs to avoid distracting spam.
        const msg = error?.message ?? "no user";
        if (msg === "Auth session missing!") {
          process.stdout.write("[gateway auth] getUser failed: session missing\n");
        } else {
          process.stdout.write(`[gateway auth] getUser failed: ${msg}\n`);
        }
      }
      return null;
    }
    return user.id;
  } catch (e) {
    if (DEBUG_AUTH) {
      process.stdout.write(`[gateway auth] getUser threw: ${e instanceof Error ? e.message : String(e)}\n`);
    }
    return null;
  }
}

function isAllowedChannel(channel: string): boolean {
  if (channel === "public-rides") return true;
  return /^ride-[A-Za-z0-9_-]+$/.test(channel);
}

const BROADCAST_EVENTS = new Set(["new-ride", "seat-updated", "ride-status-changed"]);

app.post("/api/pusher/broadcast", async (req, res) => {
  if (!pusher) {
    return res.status(503).json({
      error: "Pusher is not configured. Add PUSHER_* keys to .env",
    });
  }
  const userId = await getUserIdFromRequest(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const { channel, event, data } = req.body as {
    channel?: string;
    event?: string;
    data?: unknown;
  };
  if (!channel || !event || typeof channel !== "string" || typeof event !== "string") {
    return res.status(400).json({ error: "channel and event are required" });
  }
  if (!isAllowedChannel(channel)) {
    return res.status(403).json({ error: "Channel not allowed" });
  }
  if (!BROADCAST_EVENTS.has(event)) {
    return res.status(400).json({ error: "Event not allowed" });
  }

  try {
    await pusher.trigger(channel, event, data ?? {});
    return res.json({ ok: true });
  } catch {
    return res.status(500).json({ error: "Pusher trigger failed" });
  }
});

/**
 * Supabase access token → Firebase custom token (uid = Supabase user id).
 */
app.post("/api/auth/firebase-custom-token", async (req, res) => {
  if (!supabaseUrl || !supabaseServiceKey) {
    return res.status(503).json({
      error:
        "Server misconfiguration: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set on the gateway .env.",
    });
  }
  if (!supabaseAdmin) {
    return res.status(503).json({ error: "Supabase admin client failed to initialize." });
  }
  if (!firebaseAdminOk) {
    return res.status(503).json({
      error:
        "Firebase Admin is not configured. Set FIREBASE_SERVICE_ACCOUNT_JSON to a valid one-line service account JSON (see Firebase Console → Project settings → Service accounts).",
    });
  }

  const userId = await getUserIdFromRequest(req);
  if (!userId) {
    return res.status(401).json({
      error:
        "Unauthorized — send Authorization: Bearer <Supabase access token>. Sign in with Supabase and use the session access_token.",
    });
  }

  try {
    const token = await admin.auth().createCustomToken(userId);
    return res.json({ token });
  } catch {
    return res.status(503).json({ error: "Failed to create Firebase custom token. Check service account permissions." });
  }
});

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    pusher: Boolean(pusher),
    supabase: Boolean(supabaseAdmin),
    firebaseAdmin: firebaseAdminOk,
  });
});

/**
 * Set current user's display name in Firestore (mini onboarding / settings).
 * PATCH /api/account/update-name  body: { name: string }
 */
app.patch("/api/account/update-name", async (req, res) => {
  if (!firebaseAdminOk) {
    return res.status(503).json({ error: "Firebase Admin is not configured on the gateway." });
  }
  const userId = await getUserIdFromRequest(req);
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  if (name.length < 2) {
    return res.status(400).json({ error: "Name must be at least 2 characters" });
  }

  try {
    const db = admin.firestore();
    await db
      .collection("users")
      .doc(userId)
      .set({ name, updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    return res.json({ ok: true, name });
  } catch (e) {
    process.stdout.write(`[update-name] ${e instanceof Error ? e.message : String(e)}\n`);
    return res.status(500).json({ error: "Failed to update name" });
  }
});

/**
 * Basic public profile for mini-profile modal (authenticated viewers only).
 * GET /api/users/:id
 */
app.get("/api/users/:id", async (req, res) => {
  if (!firebaseAdminOk) {
    return res.status(503).json({ error: "Firebase Admin is not configured on the gateway." });
  }
  const viewerId = await getUserIdFromRequest(req);
  if (!viewerId) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const targetId = typeof req.params.id === "string" ? req.params.id.trim() : "";
  if (!targetId) {
    return res.status(400).json({ error: "Missing user id" });
  }

  try {
    const db = admin.firestore();
    const userSnap = await db.collection("users").doc(targetId).get();
    const ridesSnap = await db.collection("rides").where("driverId", "==", targetId).get();
    const completedRides = ridesSnap.docs.filter((d) => String((d.data() as { status?: string }).status ?? "") === "completed")
      .length;

    let name = "";
    let email = "";
    let lastActiveAt: string | null = null;
    if (userSnap.exists) {
      const u = userSnap.data() as { name?: string; email?: string; updatedAt?: { toDate?: () => Date } };
      name = String(u.name ?? "").trim();
      email = String(u.email ?? "").trim();
      const ua = u.updatedAt;
      if (ua && typeof ua.toDate === "function") {
        lastActiveAt = ua.toDate().toISOString();
      }
    }

    return res.json({
      name: name || "HopOn member",
      email,
      completedRides,
      lastActiveAt,
    });
  } catch (e) {
    process.stdout.write(`[users profile] ${e instanceof Error ? e.message : String(e)}\n`);
    return res.status(500).json({ error: "Failed to load profile" });
  }
});

/**
 * Driver-only: set ride status to completed. Idempotent for already-completed rides.
 * PATCH /api/rides/:id/complete
 */
app.patch("/api/rides/:id/complete", async (req, res) => {
  if (!firebaseAdminOk) {
    return res.status(503).json({ error: "Firebase Admin is not configured on the gateway." });
  }
  const userId = await getUserIdFromRequest(req);
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const rideId = typeof req.params.id === "string" ? req.params.id.trim() : "";
  if (!rideId) {
    return res.status(400).json({ error: "Missing ride id" });
  }

  try {
    const db = admin.firestore();
    const ref = db.collection("rides").doc(rideId);
    const snap = await ref.get();
    if (!snap.exists) {
      return res.status(404).json({ error: "Ride not found" });
    }
    const data = snap.data() as { driverId?: string; status?: string };
    if (String(data.driverId ?? "") !== userId) {
      return res.status(403).json({ error: "Forbidden" });
    }
    const st = String(data.status ?? "active");
    if (st === "completed") {
      return res.status(409).json({ error: "Ride already completed" });
    }
    if (st === "cancelled") {
      return res.status(400).json({ error: "Cannot complete a cancelled ride" });
    }

    await ref.update({
      status: "completed",
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    const updated = await ref.get();
    return res.json({
      ok: true,
      id: rideId,
      status: "completed",
      ride: updated.data() ?? null,
    });
  } catch (e) {
    process.stdout.write(`[complete ride] ${e instanceof Error ? e.message : String(e)}\n`);
    return res.status(500).json({ error: "Failed to complete ride" });
  }
});

app.listen(PORT, () => {
  process.stdout.write(
    `API gateway http://localhost:${PORT} — health: GET /api/health; Firebase token: POST /api/auth/firebase-custom-token; complete ride: PATCH /api/rides/:id/complete; profile: GET /api/users/:id\n`,
  );
});
