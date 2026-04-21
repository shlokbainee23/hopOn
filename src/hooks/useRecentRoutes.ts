import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "hopon:recent-routes:v1";
const LAST_FROM_KEY = "hopon:last-from:v1";
const MAX = 5;

export function getLastFromLocation(): string {
  try {
    const v = localStorage.getItem(LAST_FROM_KEY);
    return typeof v === "string" ? v : "";
  } catch {
    return "";
  }
}

export function rememberLastFrom(from: string): void {
  const t = from.trim();
  if (!t) return;
  try {
    localStorage.setItem(LAST_FROM_KEY, t);
  } catch {
    /* ignore */
  }
}

export type RecentRoutePair = { from: string; to: string; at: number };

function load(): RecentRoutePair[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (x): x is RecentRoutePair =>
          x !== null &&
          typeof x === "object" &&
          typeof (x as RecentRoutePair).from === "string" &&
          typeof (x as RecentRoutePair).to === "string" &&
          typeof (x as RecentRoutePair).at === "number",
      )
      .slice(0, MAX);
  } catch {
    return [];
  }
}

function save(list: RecentRoutePair[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, MAX)));
  } catch {
    /* ignore quota */
  }
}

function routeKey(f: string, t: string): string {
  return `${f.trim().toLowerCase()}→${t.trim().toLowerCase()}`;
}

/** Add or bump a pair to the front; returns the new list. */
export function mergeRecentPair(list: RecentRoutePair[], from: string, to: string): RecentRoutePair[] {
  const f = from.trim();
  const t = to.trim();
  if (!f || !t) return list;
  const k = routeKey(f, t);
  const next = list.filter((r) => routeKey(r.from, r.to) !== k);
  next.unshift({ from: f, to: t, at: Date.now() });
  return next.slice(0, MAX);
}

export function useRecentRoutes() {
  const [recent, setRecent] = useState<RecentRoutePair[]>(() =>
    typeof window === "undefined" ? [] : load(),
  );

  useEffect(() => {
    setRecent(load());
  }, []);

  const rememberPair = useCallback((from: string, to: string) => {
    rememberLastFrom(from);
    setRecent((prev) => {
      const next = mergeRecentPair(prev, from, to);
      save(next);
      return next;
    });
  }, []);

  return { recentRoutes: recent, rememberPair };
}
