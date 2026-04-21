import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ensureGsapPlugins, prefersReducedMotion } from "@/utils/animations";

const features = [
  "Live GPS route shared with your contacts",
  "In-app chat with your driver",
  "Campus-ID verified co-passengers",
  "Emergency SOS — one tap",
];

export function TheRide({ active = true }: { active?: boolean }) {
  const section = useRef<HTMLElement>(null);
  const carLane = useRef<HTMLDivElement>(null);
  const played = useRef(false);

  useEffect(() => {
    if (!active || !section.current || prefersReducedMotion()) return;
    if (played.current) return;
    played.current = true;
    ensureGsapPlugins();
    const q = gsap.utils.selector(section.current);
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.fromTo(
      q("[data-ride-left] > *"),
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, stagger: 0.12, duration: 0.75 },
    ).fromTo(
      q("[data-ride-check]"),
      { opacity: 0, x: -16 },
      { opacity: 1, x: 0, stagger: 0.1, duration: 0.5, ease: "power2.out" },
      "-=0.4",
    );
    if (carLane.current) {
      tl.fromTo(
        carLane.current,
        { yPercent: 18 },
        { yPercent: -10, duration: 2.4, ease: "power1.inOut" },
        "-=1.2",
      );
    }
    return () => {
      tl.kill();
    };
  }, [active]);

  return (
    <section
      id="ride"
      ref={section}
      className="relative flex min-h-full w-full flex-col overflow-hidden bg-[#08080f] md:min-h-[100dvh] lg:flex-row"
    >
      <div className="pointer-events-none absolute inset-0 lp-grid-bg opacity-50" />

      <div
        data-ride-left
        className="relative z-10 flex w-full flex-col justify-center px-6 py-20 md:px-12 lg:w-1/2 lg:py-24"
      >
        <p className="font-dm text-xs font-semibold uppercase tracking-[0.2em] text-[#f2f2f0]/40">During your ride</p>
        <h2 className="mt-4 font-syne text-[clamp(2rem,4vw,3.5rem)] font-bold leading-[1.05] tracking-[-0.03em] text-[#f2f2f0]">
          Every ride, tracked.
          <br />
          <span className="text-[#f2f2f0]/45">Every seat, trusted.</span>
        </h2>
        <ul className="mt-8 space-y-3">
          {features.map((f) => (
            <li
              key={f}
              data-ride-check
              className="flex items-start gap-3 font-dm text-sm text-[#f2f2f0]/75"
            >
              <span className="mt-0.5 text-[#00e676]">✓</span>
              {f}
            </li>
          ))}
        </ul>

        <div className="lp-glass relative mt-10 max-w-sm overflow-hidden rounded-[28px] border border-white/10 p-4 shadow-2xl">
          <div className="rounded-2xl bg-gradient-to-b from-zinc-800 to-zinc-950 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-dm text-[10px] text-[#f2f2f0]/45">HopOn</span>
              <span className="rounded-full bg-white/10 px-2 py-0.5 font-dm text-[9px] text-[#f2f2f0]/60">
                In ride
              </span>
            </div>
            <div className="h-24 rounded-xl bg-[#0a1628] ring-1 ring-cyan-500/20">
              <div className="flex h-full items-center justify-center font-dm text-[10px] text-cyan-400/80">
                Live map
              </div>
            </div>
            <p className="mt-3 font-dm text-xs text-[#f2f2f0]/70">Driver: batchmate · ETA updating</p>
          </div>
        </div>
      </div>

      <div className="relative flex min-h-[50vh] w-full flex-1 items-center justify-center overflow-hidden lg:min-h-screen">
        <div className="absolute inset-0 bg-gradient-to-t from-[#1a0a2e]/80 via-[#090910] to-[#090910]" />
        <div
          className="relative h-full w-full max-w-xl"
          style={{ perspective: 800 }}
        >
          <div
            className="absolute inset-x-[8%] bottom-[18%] top-[22%] origin-bottom"
            style={{ transform: "rotateX(58deg) scale(1.05)" }}
          >
            <div className="relative h-full w-full overflow-hidden rounded-sm bg-gradient-to-b from-[#1c1c24] to-[#0a0a10]">
              <div
                ref={carLane}
                className="absolute inset-0 flex flex-col items-center"
                style={{ willChange: "transform" }}
              >
                <div className="h-[200%] w-[72%] border-x border-dashed border-[#00d4ff]/25">
                  <svg className="h-full w-full opacity-90" preserveAspectRatio="none" viewBox="0 0 100 200">
                    <line
                      x1="50"
                      y1="0"
                      x2="50"
                      y2="200"
                      stroke="#00d4ff"
                      strokeWidth="0.8"
                      strokeDasharray="4 6"
                      className="lp-road-dash"
                    />
                  </svg>
                </div>
              </div>
              <div className="absolute bottom-[32%] left-1/2 flex w-16 -translate-x-1/2 flex-col items-center gap-1">
                <div className="h-10 w-14 rounded-md bg-gradient-to-b from-zinc-600 to-zinc-900 shadow-lg shadow-black/50" />
                <div className="flex gap-2">
                  <div className="h-1.5 w-3 rounded-sm bg-cyan-400/70 shadow-[0_0_8px_#00d4ff]" />
                  <div className="h-1.5 w-3 rounded-sm bg-cyan-400/70 shadow-[0_0_8px_#00d4ff]" />
                </div>
              </div>
            </div>
          </div>

          <div className="lp-glass absolute right-[6%] top-[20%] z-20 max-w-[220px] p-3 md:right-[12%]">
            <p className="font-dm text-[11px] font-medium text-[#f2f2f0]/90">
              🟢 On route · ETA 8 min · ₹30 charged
            </p>
          </div>

          <svg
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-[38%] text-[#2d1b4e]"
            viewBox="0 0 400 120"
            preserveAspectRatio="none"
            aria-hidden
          >
            <path
              fill="currentColor"
              d="M0,120 L0,85 L25,70 L45,82 L70,55 L95,75 L120,50 L150,72 L180,48 L210,68 L240,42 L270,62 L300,38 L330,58 L360,45 L400,65 L400,120 Z"
            />
            {[
              [40, 50],
              [120, 62],
              [200, 48],
              [280, 58],
              [340, 52],
            ].map(([x, y], i) => (
              <rect key={i} x={x} y={y} width="3" height="4" fill="#fbbf24" opacity="0.35" />
            ))}
          </svg>
        </div>
      </div>
    </section>
  );
}
