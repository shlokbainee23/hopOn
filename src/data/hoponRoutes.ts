/**
 * Predefined campus / commuter corridors for HopOn.
 * Each route is an ordered sequence of stops; adjacent stops are connected both ways.
 */

export const ROUTES: readonly (readonly string[])[] = [
  ["Miyapur", "Nizampet", "Bachupally", "VNR VJIET"],
  ["Miyapur", "Hitech City", "Gachibowli", "VNR VJIET"],
  ["Kukatpally", "Nizampet", "Bachupally", "VNR VJIET"],
  ["Ameerpet", "SR Nagar", "Kukatpally", "Nizampet", "Bachupally", "VNR VJIET"],
  ["Secunderabad", "Paradise", "Ameerpet", "Kukatpally", "VNR VJIET"],
  ["LB Nagar", "Uppal", "Tarnaka", "VNR VJIET"],
  ["Jubilee Hills", "Banjara Hills", "Panjagutta", "Ameerpet", "VNR VJIET"],
  ["Begumpet", "Ameerpet", "Kukatpally", "Bachupally", "VNR VJIET"],
] as const;

const _unique = new Set<string>();
for (const route of ROUTES) {
  for (const p of route) _unique.add(p);
}

/** Unique place names, sorted for stable UI */
export const LOCATIONS: string[] = [..._unique].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));

function norm(s: string): string {
  return s.trim().toLowerCase();
}

/** Resolve user input to a canonical stop name when it matches exactly (case-insensitive). */
export function resolveCanonicalStop(raw: string): string | null {
  const n = norm(raw);
  if (!n) return null;
  return LOCATIONS.find((l) => norm(l) === n) ?? null;
}

/**
 * Neighbors on any route segment that includes `from` (previous + next stops).
 */
export function getConnectedPlaces(from: string): string[] {
  const connected = new Set<string>();
  const fromNorm = norm(from);
  if (!fromNorm) return [...LOCATIONS];

  ROUTES.forEach((route) => {
    route.forEach((place, index) => {
      if (norm(place) !== fromNorm) return;
      if (route[index + 1]) connected.add(route[index + 1]!);
      if (index > 0 && route[index - 1]) connected.add(route[index - 1]!);
    });
  });

  return Array.from(connected).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
}
