import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useAuth } from "@/context/AuthContext";
import { ensureGsapPlugins, prefersReducedMotion } from "@/utils/animations";
import { useLandingSlider } from "./LandingSliderContext";

const TICKER = [
  "🟢 shlokbainee23 → VNR VJIET · 3 seats · leaving in 8 min",
  "🟢 priya_cse24 → Miyapur · 2 seats · leaving in 12 min",
  "🟢 rohit_ece → Kukatpally · 1 seat · leaving in 5 min",
  "🟢 sneha_it → VNR VJIET · 4 seats · leaving in 15 min",
];

function Particles() {
  const seeds = Array.from({ length: 48 }, (_, i) => ({
    id: i,
    left: `${(i * 17) % 100}%`,
    top: `${(i * 23) % 100}%`,
    delay: `${(i % 8) * 0.4}s`,
    size: 1 + (i % 3),
  }));
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {seeds.map((p) => (
        <span
          key={p.id}
          className="lp-particle-drift absolute rounded-full bg-white/[0.12]"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            animation: `lp-particle-drift ${8 + (p.id % 5)}s ease-in-out infinite`,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
}

function Car3D() {
  return (
    <div
      className="lp-car-float relative mx-auto"
      style={{ perspective: 1200, transformStyle: "preserve-3d" as const }}
    >
      <div
        className="relative h-32 w-52 md:h-40 md:w-64"
        style={{ transformStyle: "preserve-3d", transform: "rotateX(-12deg) rotateY(-22deg)" }}
      >
        {/* top */}
        <div
          className="absolute left-[10%] top-0 h-[45%] w-[80%] rounded-lg bg-gradient-to-b from-zinc-600 to-zinc-800"
          style={{ transform: "rotateX(90deg) translateZ(24px)", transformOrigin: "bottom center" }}
        />
        {/* front */}
        <div className="absolute bottom-0 left-0 flex h-[42%] w-full items-end justify-center rounded-lg bg-gradient-to-b from-zinc-700 to-zinc-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
          <div className="mb-2 flex w-[72%] gap-2">
            <div className="h-5 flex-1 rounded bg-cyan-400/25 shadow-[0_0_12px_rgba(0,212,255,0.35)]" />
            <div className="h-5 flex-1 rounded bg-cyan-400/25 shadow-[0_0_12px_rgba(0,212,255,0.35)]" />
          </div>
        </div>
        {/* side */}
        <div
          className="absolute bottom-0 right-0 h-[42%] w-[35%] rounded-r-lg bg-gradient-to-l from-zinc-800 to-zinc-950"
          style={{ transform: "rotateY(90deg) translateZ(0)", transformOrigin: "right center" }}
        />
        {/* wheels */}
        <div className="absolute -bottom-1 left-4 h-7 w-7 rounded-full border-2 border-zinc-600 bg-zinc-900 shadow-[0_0_12px_rgba(0,0,0,0.8)]" />
        <div className="absolute -bottom-1 right-8 h-7 w-7 rounded-full border-2 border-zinc-600 bg-zinc-900 shadow-[0_0_12px_rgba(0,0,0,0.8)]" />
      </div>
      <div
        className="pointer-events-none absolute -bottom-8 left-1/2 h-16 w-48 -translate-x-1/2 rounded-[100%] bg-[#ff6b1a]/25 blur-2xl"
        aria-hidden
      />
    </div>
  );
}

export function Hero({ active = true }: { active?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const left = useRef<HTMLDivElement>(null);
  const right = useRef<HTMLDivElement>(null);
  const played = useRef(false);
  const [tick, setTick] = useState(0);
  const { isAuthenticated } = useAuth();
  const { goToSlide } = useLandingSlider();
  const appHref = isAuthenticated ? "/find" : "/login";

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => (t + 1) % TICKER.length), 3200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!active || !root.current) return;
    if (prefersReducedMotion()) {
      played.current = true;
      return;
    }
    if (played.current) return;
    played.current = true;
    ensureGsapPlugins();
    const q = gsap.utils.selector(root.current);
    gsap.fromTo(
      q("[data-hero-left] > *"),
      { opacity: 0, x: -40 },
      {
        opacity: 1,
        x: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
        delay: 0.05,
      },
    );
    gsap.fromTo(
      q("[data-hero-right]"),
      { opacity: 0, x: 80 },
      { opacity: 1, x: 0, duration: 1.1, ease: "power3.out", delay: 0.2 },
    );
    gsap.fromTo(
      q("[data-float-card]"),
      { opacity: 0, scale: 0.85, y: 20 },
      { opacity: 1, scale: 1, y: 0, duration: 0.65, stagger: 0.12, ease: "back.out(1.4)", delay: 0.85 },
    );
  }, [active]);

  return (
    <section
      id="hero"
      ref={root}
      className="relative flex min-h-full w-full flex-col overflow-hidden bg-[#090910] lg:min-h-[100dvh] lg:flex-row"
    >
      <div className="lp-grid-bg lp-watermark absolute inset-0">HOPON</div>
      <Particles />

      <div
        ref={left}
        data-hero-left
        className="relative z-10 flex w-full flex-col justify-center px-6 pb-28 pt-28 md:px-12 lg:w-[55%] lg:pb-20 lg:pt-32"
      >
        <span className="lp-orange-glow-shadow mb-6 inline-flex w-fit items-center rounded-full bg-[#ff6b1a] px-4 py-1.5 font-dm text-[11px] font-bold uppercase tracking-[0.12em] text-white">
          ✦ VNRVJIET Campus Only
        </span>
        <h1 className="font-syne text-[clamp(2.75rem,8vw,5.5rem)] font-extrabold leading-[0.92] tracking-[-0.04em] text-[#f2f2f0]">
          Ride Together.
          <br />
          <span className="bg-gradient-to-r from-[#ff6b1a] to-[#ffb347] bg-clip-text text-transparent">
            Arrive Smarter.
          </span>
        </h1>
        <p className="mt-6 max-w-xl font-dm text-base leading-relaxed text-[#f2f2f0]/55 md:text-lg">
          HopOn connects verified campus commuters in real time. No strangers, no guessing — just your people, your
          route.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to={appHref}
            className="lp-orange-glow-shadow rounded-full bg-[#ff6b1a] px-7 py-3.5 font-dm text-sm font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition hover:bg-[#ff7d35]"
            data-cursor-hover
          >
            Open App
          </Link>
          <button
            type="button"
            onClick={() => goToSlide(1)}
            className="rounded-full border border-white/20 bg-white/[0.04] px-7 py-3.5 font-dm text-sm font-semibold text-[#f2f2f0] backdrop-blur-md transition hover:border-white/30 hover:bg-white/[0.08]"
            data-cursor-hover
          >
            How it works
          </button>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-white/[0.08] pt-8 font-dm">
          {[
            { k: "₹30", l: "avg per seat" },
            { k: "2 min", l: "avg match time" },
            { k: "100%", l: "verified students" },
          ].map((s, i) => (
            <div key={s.k} className="flex items-center gap-4">
              {i > 0 && <div className="hidden h-10 w-px bg-white/10 sm:block" />}
              <div>
                <p className="font-syne text-2xl font-bold tabular-nums text-[#f2f2f0] md:text-3xl">{s.k}</p>
                <p className="text-xs text-[#f2f2f0]/45">{s.l}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-auto hidden pt-10 md:block">
          <div className="lp-glass overflow-hidden rounded-2xl border border-white/[0.08] py-2.5 pl-4 pr-2">
            <p className="font-dm text-xs text-[#f2f2f0]/55">
              <span className="inline-block min-h-[1.25rem] transition-opacity duration-500" key={tick}>
                {TICKER[tick]}
              </span>
            </p>
          </div>
        </div>
      </div>

      <div
        ref={right}
        data-hero-right
        className="relative z-10 flex min-h-[45vh] w-full flex-1 items-center justify-center px-6 pb-24 lg:min-h-0 lg:w-[45%] lg:pb-20"
      >
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-[min(80vw,420px)] w-[min(80vw,420px)] rounded-full bg-gradient-to-tr from-[#ff6b1a]/35 via-transparent to-[#00d4ff]/15 blur-3xl" />
        </div>
        <div className="relative w-full max-w-md">
          <Car3D />
          <div
            data-float-card
            className="lp-glass lp-orange-glow-shadow absolute -left-2 top-[8%] max-w-[200px] p-3 shadow-lg md:left-0"
          >
            <p className="font-dm text-[10px] font-semibold uppercase tracking-wider text-[#00e676]">Match Found ✓</p>
            <p className="mt-1 font-dm text-xs text-[#f2f2f0]/80">Same corridor · Verified</p>
          </div>
          <div
            data-float-card
            className="lp-glass absolute -right-2 top-[38%] max-w-[160px] p-3 shadow-[0_0_20px_rgba(255,107,26,0.2)] md:right-0"
          >
            <p className="font-dm text-[10px] font-semibold uppercase tracking-wider text-[#ff6b1a]">₹30 / seat</p>
            <p className="mt-1 font-dm text-xs text-[#f2f2f0]/70">Split fairly · No haggling</p>
          </div>
          <div data-float-card className="lp-glass absolute bottom-[12%] left-[12%] max-w-[180px] p-3 md:bottom-[18%]">
            <p className="flex items-center gap-2 font-dm text-[10px] font-semibold uppercase tracking-wider text-[#00d4ff]">
              <span className="lp-pulse-dot inline-block h-2 w-2 rounded-full bg-[#00d4ff]" />
              2 min away
            </p>
            <p className="mt-1 font-dm text-xs text-[#f2f2f0]/65">Live ETA updates</p>
          </div>
        </div>
      </div>

      <div className="absolute bottom-4 left-0 right-0 z-20 px-6 md:hidden">
        <div className="lp-glass mx-auto max-w-lg py-2.5 pl-3 pr-2">
          <p className="truncate font-dm text-[11px] text-[#f2f2f0]/55">{TICKER[tick]}</p>
        </div>
      </div>
    </section>
  );
}
