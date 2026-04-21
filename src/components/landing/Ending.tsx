import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { MapPin, Radio } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ensureGsapPlugins, prefersReducedMotion } from "@/utils/animations";

export function Ending({ active = true }: { active?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const played = useRef(false);
  const { isAuthenticated } = useAuth();
  const appHref = isAuthenticated ? "/find" : "/login";

  useEffect(() => {
    if (!active || !root.current || prefersReducedMotion()) return;
    if (played.current) return;
    played.current = true;
    ensureGsapPlugins();
    const letters = root.current.querySelectorAll("[data-letter]");
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.fromTo(letters, { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.06, duration: 0.55 }).fromTo(
      root.current.querySelectorAll("[data-tagline], [data-cta], [data-corner]"),
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, stagger: 0.08, duration: 0.65 },
      "-=0.15",
    );
    return () => {
      tl.kill();
    };
  }, [active]);

  const word = "HopOn";

  return (
    <section
      id="ending"
      ref={root}
      className="relative flex min-h-full w-full flex-col items-center justify-center overflow-hidden bg-[#050508] px-6 py-28 md:min-h-[100dvh]"
    >
      <div className="pointer-events-none absolute inset-0 lp-grid-bg opacity-50" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#ff6b1a]/12 to-transparent" />

      <div className="lp-city-grid pointer-events-none absolute inset-0 opacity-40">
        <div
          className="absolute left-1/2 top-1/2 h-[140%] w-[140%] -translate-x-1/2 -translate-y-1/2"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,107,26,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,107,26,0.06) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        {Array.from({ length: 40 }).map((_, i) => (
          <span
            key={i}
            className="absolute h-1 w-1 rounded-full bg-[#ff6b1a]/40"
            style={{
              left: `${(i * 17) % 100}%`,
              top: `${(i * 23) % 100}%`,
              animation: `lp-pulse-dot ${3 + (i % 4)}s ease-in-out infinite`,
              animationDelay: `${i * 0.08}s`,
            }}
          />
        ))}
      </div>

      <div
        data-corner
        className="lp-glass absolute left-4 top-24 z-20 flex items-center gap-2 px-3 py-2 md:left-10 md:top-28"
      >
        <MapPin className="h-4 w-4 text-[#ff6b1a]" />
        <span className="font-dm text-xs font-medium text-[#f2f2f0]/80">VNR VJIET Campus</span>
      </div>
      <div
        data-corner
        className="lp-glass absolute right-4 top-24 z-20 flex items-center gap-2 px-3 py-2 md:right-10 md:top-28"
      >
        <Radio className="h-4 w-4 text-[#00e676]" />
        <span className="font-dm text-xs font-medium text-[#f2f2f0]/80">Live · 3 rides available now</span>
      </div>

      <div className="relative z-10 flex flex-col items-center text-center">
        <h2 className="font-syne text-[clamp(3rem,12vw,6.5rem)] font-extrabold tracking-[-0.05em] text-[#f2f2f0]">
          {word.split("").map((ch, i) => (
            <span key={`${ch}-${i}`} data-letter className="inline-block">
              {ch}
            </span>
          ))}
        </h2>
        <p data-tagline className="mt-6 font-dm text-lg text-[#f2f2f0]/55 md:text-xl">
          Smart. Safe. Seamless.
        </p>
        <div data-cta className="mt-10 flex flex-col items-center gap-4">
          <Link
            to={appHref}
            className="lp-orange-glow-shadow rounded-full bg-[#ff6b1a] px-10 py-4 font-dm text-base font-bold text-white shadow-[0_0_40px_rgba(255,107,26,0.35)] transition hover:bg-[#ff7d35]"
            data-cursor-hover
          >
            Open App →
          </Link>
          <p className="font-dm text-xs text-[#f2f2f0]/40">@vnrvjiet students only</p>
        </div>
      </div>

      <div
        data-corner
        className="lp-glass lp-drift-card absolute bottom-24 left-[6%] z-10 hidden max-w-[160px] p-3 md:block"
        style={{ animationDelay: "0s" }}
      >
        <p className="font-dm text-[10px] text-[#f2f2f0]/65">Match found</p>
      </div>
      <div
        data-corner
        className="lp-glass lp-drift-card absolute bottom-32 right-[8%] z-10 hidden max-w-[160px] p-3 md:block"
        style={{ animationDelay: "2s" }}
      >
        <p className="font-dm text-[10px] text-[#f2f2f0]/65">₹30 · arrived</p>
      </div>
      <div
        data-corner
        className="lp-glass lp-drift-card absolute bottom-40 left-[40%] z-10 hidden max-w-[140px] p-3 md:block"
        style={{ animationDelay: "4s" }}
      >
        <p className="font-dm text-[10px] text-[#f2f2f0]/65">Rate ★★★★★</p>
      </div>

      <div className="absolute bottom-8 left-6 z-20 flex flex-wrap gap-3 md:left-12">
        {["Verified", "Cashless", "Tracked"].map((t) => (
          <span
            key={t}
            data-corner
            className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 font-dm text-[10px] font-semibold uppercase tracking-wider text-[#f2f2f0]/50"
          >
            {t}
          </span>
        ))}
      </div>
      <div
        data-corner
        className="lp-glass absolute bottom-8 right-6 z-20 max-w-[200px] p-3 text-right md:right-12"
      >
        <p className="font-dm text-[10px] text-[#f2f2f0]/45">Scan to open on mobile</p>
        <div className="mt-2 inline-block h-14 w-14 rounded-lg border border-dashed border-white/20 bg-white/[0.03]" />
      </div>
    </section>
  );
}
