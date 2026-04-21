import { useMemo, type ReactNode } from "react";

type Props = {
  watermark: string;
  glows?: ReactNode;
  particleTint?: "orange" | "cyan" | "green" | "white" | "mixed";
  seed?: number;
};

function particleColor(t: Props["particleTint"], i: number): string {
  if (t === "orange") return "rgba(255,107,26,0.55)";
  if (t === "cyan") return "rgba(0,212,255,0.45)";
  if (t === "green") return "rgba(0,230,118,0.45)";
  if (t === "white") return "rgba(255,255,255,0.35)";
  const cycle = ["rgba(255,107,26,0.5)", "rgba(0,212,255,0.4)", "rgba(255,255,255,0.3)", "rgba(0,230,118,0.35)"];
  return cycle[i % cycle.length]!;
}

export function SlideBackground({ watermark, glows, particleTint = "mixed", seed = 0 }: Props) {
  const particles = useMemo(() => {
    const out: { id: string; left: string; top: string; size: number; duration: number; delay: number }[] = [];
    const rnd = (n: number) => {
      const x = Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453;
      return x - Math.floor(x);
    };
    const count = 9;
    for (let i = 0; i < count; i++) {
      out.push({
        id: `${seed}-${i}`,
        left: `${8 + rnd(i) * 84}%`,
        top: `${10 + rnd(i + 17) * 80}%`,
        size: 2 + Math.floor(rnd(i + 3) * 4),
        duration: 6 + rnd(i + 5) * 8,
        delay: rnd(i + 7) * 5,
      });
    }
    return out;
  }, [seed]);

  return (
    <>
      <div className="bg-grid" aria-hidden />
      {glows ?? null}
      <div className="bg-watermark" aria-hidden>
        {watermark}
      </div>
      {particles.map((p, i) => (
        <span
          key={p.id}
          className="particle"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            background: particleColor(particleTint, i),
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </>
  );
}
