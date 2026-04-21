import type { CSSProperties } from "react";

/** Visual system backgrounds — no photography; SVG/UI metaphors only. */
export type SlideVisualVariant = "hero" | "flow" | "features" | "preview" | "social" | "cta";

const STROKE = "rgba(255,255,255,0.07)";
const STROKE_DIM = "rgba(255,255,255,0.045)";
const ACCENT = "rgba(255,106,26,0.05)";
const SUCCESS = "rgba(74,222,128,0.08)";

type Props = {
  variant: SlideVisualVariant;
  className?: string;
  style?: CSSProperties;
};

/**
 * Abstract route/network/UI layers. Accent opacity capped ~0.08 for readability.
 */
export function AbstractSlideBackground({ variant, className = "", style }: Props) {
  return (
    <div
      className={`slide-photo hlm-abstract-bg pointer-events-none absolute inset-0 z-0 overflow-hidden bg-hopon-bg ${className}`}
      style={style}
      aria-hidden
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 1920 1080"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="hlm-grad-v" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,106,26,0.05)" stopOpacity={1} />
            <stop offset="100%" stopColor="rgba(255,106,26,0)" stopOpacity={0} />
          </linearGradient>
        </defs>

        {/* Base vignette — very light */}
        <rect width="100%" height="100%" fill="rgba(0,0,0,0.15)" />

        {variant === "hero" && <HeroLayer />}
        {variant === "flow" && <FlowLayer />}
        {variant === "features" && <FeaturesLayer />}
        {variant === "preview" && <PreviewLayer />}
        {variant === "social" && <SocialLayer />}
        {variant === "cta" && <CtaLayer />}
      </svg>
    </div>
  );
}

function HeroLayer() {
  return (
    <g>
      <rect x="0" y="0" width="1920" height="1080" fill="url(#hlm-grad-v)" opacity={0.85} />
      {/* Route graph */}
      <path
        d="M 280 620 Q 520 480 780 540 T 1240 500 L 1580 420"
        fill="none"
        stroke={ACCENT}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
      <circle cx="280" cy="620" r="6" fill="none" stroke={STROKE} strokeWidth={1.2} />
      <circle cx="780" cy="540" r="6" fill="none" stroke={ACCENT} strokeWidth={1.2} />
      <circle cx="1240" cy="500" r="6" fill="none" stroke={STROKE} strokeWidth={1.2} />
      <circle cx="1580" cy="420" r="8" fill="none" stroke={SUCCESS} strokeWidth={1.2} />
      {/* UI window frames */}
      <rect x="1180" y="220" width="420" height="280" rx="12" fill="none" stroke={STROKE} strokeWidth={1} opacity={0.9} />
      <line x1="1200" y1="280" x2="1560" y2="280" stroke={STROKE_DIM} strokeWidth={1} />
      <rect x="1220" y="310" width="340" height="36" rx="6" fill="rgba(255,255,255,0.03)" stroke="none" />
      <rect x="1220" y="360" width="200" height="36" rx="6" fill="rgba(255,255,255,0.02)" stroke="none" />
      {/* Secondary panel */}
      <rect x="200" y="200" width="320" height="200" rx="10" fill="none" stroke={STROKE_DIM} strokeWidth={1} />
    </g>
  );
}

function FlowLayer() {
  const y = 520;
  const xs = [320, 640, 960, 1280];
  return (
    <g>
      <line x1={xs[0]} y1={y} x2={xs[3]} y2={y} stroke={STROKE} strokeWidth={1} />
      {xs.map((x, i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={i === 3 ? 10 : 8}
          fill="rgba(8,8,10,0.55)"
          stroke={i === 2 ? ACCENT : STROKE}
          strokeWidth={1}
        />
      ))}
      <path d="M 1280 520 L 1440 400" stroke={STROKE_DIM} strokeWidth={1} fill="none" />
      <rect x="1380" y="340" width="200" height="120" rx="8" fill="none" stroke={STROKE} strokeWidth={1} />
    </g>
  );
}

function FeaturesLayer() {
  const cells = [
    [240, 280],
    [600, 280],
    [240, 520],
    [600, 520],
  ];
  return (
    <g>
      <rect x="180" y="200" width="800" height="520" rx="16" fill="none" stroke={STROKE_DIM} strokeWidth={1} />
      {cells.map(([x, y], i) => (
        <rect
          key={i}
          x={x}
          y={y}
          width="300"
          height="180"
          rx="12"
          fill="rgba(255,255,255,0.02)"
          stroke={STROKE}
          strokeWidth={1}
        />
      ))}
      <line x1="980" y1="260" x2="1700" y2="260" stroke={ACCENT} strokeWidth={1} opacity={0.7} />
      <circle cx="1700" cy="260" r="5" fill={ACCENT} opacity={0.6} />
    </g>
  );
}

function PreviewLayer() {
  return (
    <g>
      {/* App chrome */}
      <rect x="1100" y="200" width="680" height="640" rx="20" fill="rgba(0,0,0,0.2)" stroke={STROKE} strokeWidth={1} />
      <rect x="1120" y="220" width="640" height="40" rx="8" fill="rgba(255,255,255,0.04)" />
      <circle cx="1140" cy="240" r="6" fill={ACCENT} opacity={0.5} />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect
          key={i}
          x="1140"
          y={300 + i * 72}
          width="600"
          height="52"
          rx="10"
          fill="rgba(255,255,255,0.02)"
          stroke={STROKE_DIM}
          strokeWidth={1}
        />
      ))}
      {/* Left: schematic route */}
      <path d="M 200 400 L 400 360 L 600 420 L 800 380" fill="none" stroke={ACCENT} strokeWidth={1.2} strokeDasharray="6 8" />
      <circle cx="800" cy="380" r="7" fill="none" stroke={SUCCESS} strokeWidth={1} />
    </g>
  );
}

function SocialLayer() {
  return (
    <g>
      <circle cx="960" cy="420" r="180" fill="none" stroke={STROKE_DIM} strokeWidth={1} />
      <circle cx="720" cy="480" r="12" fill="rgba(255,255,255,0.04)" stroke={STROKE} />
      <circle cx="960" cy="420" r="12" fill="rgba(255,255,255,0.04)" stroke={STROKE} />
      <circle cx="1200" cy="480" r="12" fill="rgba(255,255,255,0.04)" stroke={STROKE} />
      <line x1="732" y1="480" x2="948" y2="432" stroke={STROKE} strokeWidth={1} />
      <line x1="972" y1="432" x2="1188" y2="480" stroke={STROKE} strokeWidth={1} />
      <rect x="760" y="620" width="400" height="120" rx="10" fill="rgba(255,255,255,0.02)" stroke={STROKE_DIM} strokeWidth={1} />
    </g>
  );
}

function CtaLayer() {
  const nodes = [
    [420, 380],
    [1500, 360],
    [720, 680],
    [1200, 700],
  ] as const;
  return (
    <g>
      <circle cx="960" cy="520" r="320" fill="none" stroke={STROKE_DIM} strokeWidth={1} opacity={0.55} />
      <circle cx="960" cy="520" r="220" fill="none" stroke={STROKE_DIM} strokeWidth={1} opacity={0.45} />
      <circle cx="960" cy="520" r="120" fill="none" stroke={ACCENT} strokeWidth={1} opacity={0.4} />
      <circle cx="960" cy="520" r="14" fill="rgba(255,106,26,0.1)" stroke={ACCENT} strokeWidth={1} />
      {nodes.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="5" fill="none" stroke={STROKE} strokeWidth={1} opacity={0.75} />
      ))}
    </g>
  );
}
