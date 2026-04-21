import { getConnectedPlaces, LOCATIONS, resolveCanonicalStop } from "@/data/hoponRoutes";
import type { RecentRoutePair } from "@/hooks/useRecentRoutes";

export type FlatComboItem =
  | { kind: "recent"; pair: RecentRoutePair; key: string }
  | { kind: "place"; place: string; section: "primary" | "secondary"; key: string };

export function splitHighlight(
  text: string,
  query: string,
): { before: string; match: string; after: string } | null {
  const q = query.trim();
  if (!q) return null;
  const lower = text.toLowerCase();
  const qi = lower.indexOf(q.toLowerCase());
  if (qi < 0) return null;
  return {
    before: text.slice(0, qi),
    match: text.slice(qi, qi + q.length),
    after: text.slice(qi + q.length),
  };
}

export function filterRecentRoutesByQuery(routes: RecentRoutePair[], query: string): RecentRoutePair[] {
  const q = query.trim().toLowerCase();
  if (!q) return routes;
  return routes.filter((r) => r.from.toLowerCase().includes(q) || r.to.toLowerCase().includes(q));
}

export function computeSuggestionGroups(
  mode: "from" | "to",
  value: string,
  peerFromValue: string,
): { primarySuggestions: string[]; secondarySuggestions: string[] } {
  const q = value.trim().toLowerCase();
  const matchesLocation = (place: string) => !q || place.toLowerCase().includes(q);

  if (mode === "from") {
    const all = LOCATIONS.filter(matchesLocation);
    return { primarySuggestions: all, secondarySuggestions: [] };
  }

  const resolvedPeer = resolveCanonicalStop(peerFromValue);
  const connected = resolvedPeer ? getConnectedPlaces(resolvedPeer) : [];
  const primary = connected.filter(matchesLocation);
  const primarySet = new Set(primary.map((p) => p.toLowerCase()));
  const secondary = LOCATIONS.filter((p) => matchesLocation(p) && !primarySet.has(p.toLowerCase()));
  return { primarySuggestions: primary, secondarySuggestions: secondary };
}

export function hasNoSearchResults(
  value: string,
  recentLen: number,
  primaryLen: number,
  secondaryLen: number,
): boolean {
  const q = value.trim();
  if (!q) return false;
  return recentLen === 0 && primaryLen === 0 && secondaryLen === 0;
}

export function buildFlatSelectableItems(
  filteredRecent: RecentRoutePair[],
  primarySuggestions: string[],
  secondaryVisible: string[],
): FlatComboItem[] {
  const items: FlatComboItem[] = [];
  for (const pair of filteredRecent) {
    items.push({
      kind: "recent",
      pair,
      key: `recent-${pair.from}-${pair.to}-${pair.at}`,
    });
  }
  for (const place of primarySuggestions) {
    items.push({ kind: "place", place, section: "primary", key: `p-${place}` });
  }
  for (const place of secondaryVisible) {
    items.push({ kind: "place", place, section: "secondary", key: `s-${place}` });
  }
  return items;
}
