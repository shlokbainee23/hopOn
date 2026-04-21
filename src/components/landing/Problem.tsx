import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ensureGsapPlugins, prefersReducedMotion } from "@/utils/animations";

const cards = [
  { icon: "⏱", text: "45+ minutes wasted daily on commute uncertainty" },
  { icon: "💸", text: "Autos cost 3× more than a shared ride" },
  { icon: "😰", text: "No way to know if classmates are taking the same route" },
];

export function Problem({ active = true }: { active?: boolean }) {
  const section = useRef<HTMLElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const played = useRef(false);

  useEffect(() => {
    if (!active || !section.current) return;
    if (prefersReducedMotion()) {
      played.current = true;
      return;
    }
    if (played.current) return;
    played.current = true;
    ensureGsapPlugins();
    const q = gsap.utils.selector(section.current);
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.fromTo(
      q("[data-problem-head] > *"),
      { opacity: 0, y: 60 },
      { opacity: 1, y: 0, duration: 0.85, stagger: 0.15 },
    ).fromTo(
      q("[data-pain-card]"),
      { opacity: 0, scale: 0.92, y: 30 },
      { opacity: 1, scale: 1, y: 0, duration: 0.7, stagger: 0.1 },
      "-=0.35",
    );
    if (line.current) {
      tl.fromTo(
        line.current,
        { scaleX: 0 },
        { scaleX: 1, duration: 1.2, ease: "power2.inOut" },
        "-=0.4",
      );
    }
  }, [active]);

  return (
    <section
      id="problem"
      ref={section}
      className="relative flex min-h-full w-full flex-col justify-center overflow-hidden bg-[#07070d] px-6 py-24 md:min-h-[100dvh] md:px-12"
    >
      <div className="pointer-events-none absolute inset-0 lp-grid-bg opacity-80" />
      <div className="pointer-events-none absolute inset-x-0 top-[42%] h-px bg-gradient-to-r from-transparent via-[#00d4ff]/15 to-transparent" />

      <div className="pointer-events-none absolute inset-0">
        {Array.from({ length: 64 }).map((_, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-white/[0.08]"
            style={{
              width: 1 + (i % 2),
              height: 1 + (i % 2),
              left: `${(i * 13) % 100}%`,
              top: `${(i * 19) % 100}%`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-2 lg:items-center">
        <div data-problem-head className="max-w-xl">
          <p className="font-dm text-xs font-semibold uppercase tracking-[0.2em] text-[#f2f2f0]/40">The Problem</p>
          <h2 className="mt-4 font-syne text-[clamp(2rem,5vw,4.5rem)] font-bold leading-[1.05] tracking-[-0.03em] text-[#f2f2f0]">
            Every morning.
            <br />
            Same bus. Same wait.
            <br />
            <span className="text-[#f2f2f0]/50">Same frustration.</span>
          </h2>
        </div>

        <div className="relative flex min-h-[280px] items-end justify-center lg:min-h-[360px]">
          <svg viewBox="0 0 320 280" className="h-full max-h-[320px] w-full max-w-sm text-[#f2f2f0]/08" aria-hidden>
            <defs>
              <linearGradient id="busStopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#00d4ff" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#ff6b1a" stopOpacity="0.08" />
              </linearGradient>
            </defs>
            <rect x="40" y="200" width="240" height="8" rx="2" fill="url(#busStopGrad)" />
            <rect x="150" y="40" width="20" height="168" fill="currentColor" />
            <ellipse cx="160" cy="220" rx="100" ry="12" fill="black" opacity="0.35" />
            <circle cx="160" cy="120" r="36" fill="currentColor" opacity="0.12" />
            <path
              d="M148 100 L160 88 L172 100 L168 132 L152 132 Z"
              fill="currentColor"
              opacity="0.2"
            />
          </svg>
        </div>
      </div>

      <div className="relative z-10 mx-auto mt-14 grid w-full max-w-4xl gap-4 md:grid-cols-3">
        {cards.map((c) => (
          <div
            key={c.text}
            data-pain-card
            className="lp-glass flex gap-3 border-l-4 border-l-[#ff6b1a] p-4 shadow-[0_0_20px_rgba(255,107,26,0.08)]"
          >
            <span className="text-2xl" aria-hidden>
              {c.icon}
            </span>
            <p className="font-dm text-sm leading-snug text-[#f2f2f0]/75">{c.text}</p>
          </div>
        ))}
      </div>

      <div ref={line} className="relative z-10 mx-auto mt-20 h-px w-full max-w-4xl origin-left bg-gradient-to-r from-[#ff6b1a] via-[#00d4ff] to-transparent shadow-[0_0_24px_rgba(255,107,26,0.4)]" />
    </section>
  );
}
