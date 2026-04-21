/**
 * HopOn is dark-first; Tailwind uses `darkMode: ["class"]`.
 */
export function ensureDarkMode(): void {
  if (typeof document === "undefined") return;
  document.documentElement.classList.add("dark");
}
