/** "Shlok Bhatt" → "Shlok B." — first name + last initial */
export function formatNameShort(fullName: string): string {
  const t = fullName.trim().replace(/\s+/g, " ");
  if (!t) return "";
  const parts = t.split(" ");
  if (parts.length === 1) return parts[0]!;
  const first = parts[0]!;
  const last = parts[parts.length - 1]!;
  const initial = last[0]?.toUpperCase() ?? "";
  return initial ? `${first} ${initial}.` : first;
}

export function initialFromName(name: string): string {
  const t = name.trim();
  if (!t) return "?";
  return t[0]!.toUpperCase();
}
