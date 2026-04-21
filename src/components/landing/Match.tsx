import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Car } from "lucide-react";
import { ensureGsapPlugins, prefersReducedMotion } from "@/utils/animations";

export function Match({ active = true }: { active?: boolean }) {
  const section = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const played = useRef(false);
  const [connected, setConnected] = useState(prefersReducedMotion());

  useEffect(() => {
    const el = section.current;
    const path = pathRef.current;
    if (!active || !el || !path) return;

    if (prefersReducedMotion()) {
      setConnected(true);
      return;
    }

    if (played.current) return;
    played.current = true;

    ensureGsapPlugins();
    const len = path.getTotalLength();
    path.style.strokeDasharray = `${len}`;
    path.style.strokeDashoffset = `${len}`;
    const q = gsap.utils.selector(el);

    const tl = gsap.timeline({ defaults: { ease: "power2.out" } });

    tl.to(path, {
      strokeDashoffset: 0,
      duration: 1.35,
      ease: "power2.inOut",
      onUpdate: function () {
        setConnected(this.progress() > 0.88);
      },
      onComplete: () => setConnected(true),
    })
      .fromTo(
        q("[data-match-card]"),
        { opacity: 0, scale: 0.88, y: 40 },
        { opacity: 1, scale: 1, y: 0, duration: 0.75, ease: "power3.out" },
        "-=0.45",
      )
      .fromTo(
        q("[data-match-car]"),
        { x: 120, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.85 },
        "-=0.9",
      );

    return () => {
      tl.kill();
    };
  }, [active]);

  const reduced = prefersReducedMotion();

  return (
    <section
      id="match"
      ref={section}
      className="relative flex min-h-full w-full flex-col items-center justify-center overflow-hidden bg-[#090910] px-6 py-24 md:min-h-[100dvh]"
    >
      <div className="pointer-events-none absolute inset-0 lp-grid-bg opacity-60" />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[min(90vw,520px)] w-[min(90vw,520px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#ff6b1a]/25 via-transparent to-[#00d4ff]/20 blur-3xl transition-opacity duration-700"
        style={{ opacity: connected ? 1 : 0.5 }}
      />

      <div className="relative z-10 mb-10 text-center">
        <p className="font-dm text-xs font-semibold uppercase tracking-[0.2em] text-[#f2f2f0]/40">
          How it works — Step 2
        </p>
        <h2 className="mt-3 font-syne text-[clamp(2rem,4vw,3.25rem)] font-bold tracking-[-0.03em] text-[#f2f2f0]">
          In seconds, not minutes.
        </h2>
        <p className="mx-auto mt-3 max-w-md font-dm text-sm text-[#f2f2f0]/55">
          Our smart matching connects verified commuters going the same way.
        </p>
      </div>

      <div className="relative z-10 h-[min(52vh,420px)] w-full max-w-3xl">
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 320" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ff6b1a" />
              <stop offset="100%" stopColor="#00d4ff" />
            </linearGradient>
          </defs>
          <path
            ref={pathRef}
            d="M 72 248 Q 200 80 328 72"
            fill="none"
            stroke="url(#lineGrad)"
            strokeWidth="3"
            strokeLinecap="round"
            className="drop-shadow-[0_0_12px_rgba(255,107,26,0.5)]"
          />
        </svg>

        <div className="absolute bottom-[12%] left-[8%] flex flex-col items-center gap-2 md:left-[12%]">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#00d4ff]/40 bg-[#00d4ff]/15 shadow-[0_0_24px_rgba(0,212,255,0.25)] ring-4 ring-[#00d4ff]/10">
            <span className="font-dm text-xs font-bold text-[#f2f2f0]">You</span>
          </div>
        </div>

        <div className="absolute right-[8%] top-[10%] flex flex-col items-center gap-2 md:right-[14%]">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#ff6b1a]/40 bg-[#ff6b1a]/15 shadow-[0_0_24px_rgba(255,107,26,0.3)] ring-4 ring-[#ff6b1a]/10">
            <span className="max-w-[4.5rem] truncate text-center font-dm text-[10px] font-bold leading-tight text-[#f2f2f0]">
              shlokbainee23
            </span>
          </div>
        </div>

        <div data-match-car className="absolute -right-4 bottom-[8%] flex items-center gap-2 md:right-[6%]">
          <div className="flex gap-1">
            <span className="h-2 w-4 rounded-sm bg-cyan-300/80 shadow-[0_0_12px_#00d4ff]" />
            <span className="h-2 w-4 rounded-sm bg-cyan-300/80 shadow-[0_0_12px_#00d4ff]" />
          </div>
          <Car className="h-10 w-10 text-[#f2f2f0]/80" strokeWidth={1.2} />
        </div>

        <div
          data-match-card
          className="lp-glass lp-orange-glow-shadow absolute left-1/2 top-1/2 w-[min(calc(100%-2rem),340px)] -translate-x-1/2 -translate-y-1/2 p-6 text-center"
          style={{ opacity: reduced ? 1 : undefined }}
        >
          <p className="font-dm text-xs font-semibold uppercase tracking-[0.15em] text-[#ff6b1a]">✦ Match Found</p>
          <p className="mt-2 font-syne text-lg font-bold text-[#f2f2f0]">
            shlokbainee23 <span className="text-[#f2f2f0]/35">→</span> VNR VJIET
          </p>
          <p className="mt-2 font-dm text-sm text-[#f2f2f0]/55">Car · ₹30/seat · 2 min away</p>
          <button
            type="button"
            className="lp-orange-glow-shadow mt-5 w-full rounded-full bg-[#ff6b1a] py-3 font-dm text-sm font-bold text-white"
            data-cursor-hover
          >
            Confirm Ride
          </button>
        </div>
      </div>

      <div className="relative z-10 mt-12 flex flex-wrap justify-center gap-3">
        {["🔒 Verified students only", "🎯 Route-based matching", "⚡ Real-time availability"].map((t) => (
          <span
            key={t}
            className="lp-glass rounded-full px-4 py-2 font-dm text-xs font-medium text-[#f2f2f0]/80"
          >
            {t}
          </span>
        ))}
      </div>
    </section>
  );
}
