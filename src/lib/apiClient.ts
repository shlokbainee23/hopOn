/**
 * HopOn Render gateway — all browser calls go through {@link fetchApi} / {@link resolveApiUrl}.
 * Dev: leave `VITE_API_URL` unset to use relative `/api/*` (Vite proxy).
 * Production (Vercel): set `VITE_API_URL` to your Render service URL (no trailing slash).
 */

function trimApiBase(raw: string | undefined): string {
  const s = String(raw ?? "").trim();
  return s ? s.replace(/\/$/, "") : "";
}

/** Prefer `VITE_API_URL`; falls back to legacy gateway env vars until configs are migrated. */
export function getApiBaseUrl(): string {
  return (
    trimApiBase(import.meta.env.VITE_API_URL) ||
    trimApiBase(import.meta.env.VITE_API_GATEWAY_URL) ||
    trimApiBase(import.meta.env.VITE_PUSHER_GATEWAY_URL)
  );
}

export class ApiConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiConfigError";
  }
}

export class BackendUnreachableError extends Error {
  constructor(
    message = "Cannot reach the HopOn API right now. The server may be waking up — wait a few seconds and try again.",
  ) {
    super(message);
    this.name = "BackendUnreachableError";
  }
}

const TRANSIENT_HTTP = new Set([502, 503, 504]);

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function backoffMs(attemptIndex: number): number {
  const base = 600 * 2 ** attemptIndex;
  const jitter = Math.random() * 350;
  return Math.min(base + jitter, 12_000);
}

function shouldRetryResponse(res: Response): boolean {
  return TRANSIENT_HTTP.has(res.status);
}

/**
 * Absolute URL for an API path (e.g. `/api/health`).
 * @throws ApiConfigError in production when no base URL is configured.
 */
export function resolveApiUrl(apiPath: string): string {
  const path = apiPath.startsWith("/") ? apiPath : `/${apiPath}`;
  const base = getApiBaseUrl();
  if (base) return `${base}${path}`;
  if (import.meta.env.DEV) return path;
  throw new ApiConfigError(
    "Set VITE_API_URL to your Render API base URL in Vercel (e.g. https://your-service.onrender.com). No trailing slash.",
  );
}

function isLikelyNetworkFailure(err: unknown): boolean {
  if (!(err instanceof Error)) return true;
  const msg = err.message.toLowerCase();
  if (err.name === "TypeError" && msg.includes("fetch")) return true;
  if (msg.includes("networkerror") || msg.includes("failed to fetch") || msg.includes("load failed"))
    return true;
  return false;
}

/**
 * Gateway fetch with retries for cold Render instances and transient proxies.
 */
export async function fetchApi(
  apiPath: string,
  init: RequestInit = {},
  options: { maxAttempts?: number } = {},
): Promise<Response> {
  const url = resolveApiUrl(apiPath);
  const maxAttempts = Math.max(1, options.maxAttempts ?? 4);
  let lastResponse: Response | undefined;
  let lastError: unknown;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const res = await fetch(url, init);
      lastResponse = res;
      if (res.ok || !shouldRetryResponse(res)) return res;
      lastError = new Error(`HTTP ${res.status}`);
    } catch (e) {
      lastError = e;
      if (init.signal?.aborted) throw e;
    }

    if (attempt < maxAttempts - 1) await sleep(backoffMs(attempt));
  }

  if (lastResponse && shouldRetryResponse(lastResponse)) return lastResponse;

  if (isLikelyNetworkFailure(lastError)) {
    throw new BackendUnreachableError();
  }
  if (lastError instanceof Error) throw lastError;
  throw new BackendUnreachableError();
}
