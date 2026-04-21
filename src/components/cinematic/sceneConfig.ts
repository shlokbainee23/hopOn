export interface CinematicScene {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  /** CSS background (gradient) */
  gradient: string;
  /** Scene 4: minimal HUD copy (no “card”—typographic overlay only) */
  hud?: string;
}

/**
 * Six beats — mapped 1:1 to the scroll timeline (film chapters, not page sections).
 */
export const CINEMATIC_SCENES: CinematicScene[] = [
  {
    id: "scene1",
    kicker: "I",
    title: "Anticipation",
    subtitle: "The ride finds you.",
    gradient: "linear-gradient(165deg, #050403 0%, #1c1917 48%, #292524 100%)",
  },
  {
    id: "scene2",
    kicker: "II",
    title: "Connection",
    subtitle: "Someone is already going your way.",
    gradient: "linear-gradient(175deg, #020617 0%, #1e293b 42%, #334155 100%)",
  },
  {
    id: "scene3",
    kicker: "III",
    title: "Depth",
    subtitle: "Closer. Clearer. On the way.",
    gradient: "linear-gradient(180deg, #09090b 0%, #27272a 50%, #3f3f46 100%)",
  },
  {
    id: "scene4",
    kicker: "IV",
    title: "Signal",
    subtitle: "Certainty without noise.",
    gradient: "linear-gradient(170deg, #0c0a09 0%, #431407 38%, #9a3412 100%)",
    hud: "MATCH · SEAT LOCKED · CHAT OPEN",
  },
  {
    id: "scene5",
    kicker: "V",
    title: "Drift",
    subtitle: "Share the road — horizontal miles.",
    gradient: "linear-gradient(185deg, #020617 0%, #0f172a 52%, #1e3a5f 100%)",
  },
  {
    id: "scene6",
    kicker: "VI",
    title: "HopOn",
    subtitle: "End of reel.",
    gradient: "linear-gradient(160deg, #000000 0%, #09090b 40%, #171717 100%)",
  },
];
