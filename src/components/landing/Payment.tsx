import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { Star } from "lucide-react";
import { ensureGsapPlugins, prefersReducedMotion } from "@/utils/animations";

export function Payment({ active = true }: { active?: boolean }) {
  const section = useRef<HTMLElement>(null);
  const circle = useRef<SVGCircleElement>(null);
  const played = useRef(false);

  useEffect(() => {
    if (!active || !section.current || prefersReducedMotion()) return;
    if (played.current) return;
    played.current = true;
    ensureGsapPlugins();
    const q = gsap.utils.selector(section.current);
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.fromTo(
      q("[data-pay-text] > *"),
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, stagger: 0.12, duration: 0.8 },
    ).fromTo(
      q("[data-orbit-card]"),
      { opacity: 0, scale: 0.9, y: 20 },
      { opacity: 1, scale: 1, y: 0, stagger: 0.12, duration: 0.65, ease: "back.out(1.2)" },
      "-=0.45",
    );

    const c = circle.current;
    if (c) {
      const len = typeof c.getTotalLength === "function" ? c.getTotalLength() : 2 * Math.PI * 44;
      c.style.strokeDasharray = `${len}`;
      c.style.strokeDashoffset = `${len}`;
      tl.to(
        c,
        { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut" },
        "-=0.9",
      );
    }
    return () => {
      tl.kill();
    };
  }, [active]);

  const confetti = Array.from({ length: 18 }, (_, i) => ({
    id: i,
    left: `${10 + (i * 19) % 80}%`,
    delay: `${i * 0.04}s`,
    tx: `${(i % 5) * 8 - 16}px`,
    ty: `${-60 - (i % 7) * 12}px`,
    color: i % 2 === 0 ? "#ff6b1a" : "#00d4ff",
  }));

  return (
    <section
      id="payment"
      ref={section}
      className="relative flex min-h-full w-full flex-col items-center justify-center overflow-hidden bg-[#090910] px-6 py-24 md:min-h-[100dvh]"
    >
      <div className="pointer-events-none absolute inset-0 lp-grid-bg opacity-70" />
      <div className="pointer-events-none absolute left-1/2 top-[40%] h-[min(70vw,480px)] w-[min(70vw,480px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ff6b1a]/20 blur-[100px]" />

      <div data-pay-text className="relative z-10 text-center">
        <p className="font-dm text-xs font-semibold uppercase tracking-[0.2em] text-[#f2f2f0]/40">Dropoff</p>
        <h2 className="mt-4 font-syne text-[clamp(2rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#f2f2f0]">
          Zero friction.
          <br />
          <span className="bg-gradient-to-r from-[#ff6b1a] to-[#ffb84d] bg-clip-text text-transparent">
            Zero cash. Zero awkward splits.
          </span>
        </h2>
        <p className="mx-auto mt-4 max-w-md font-dm text-sm text-[#f2f2f0]/55">
          Payments are automatic. Rate in one tap. Done.
        </p>
      </div>

      <div className="relative z-10 my-16 flex h-[min(52vw,280px)] w-[min(52vw,280px)] items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-[#ff6b1a]/10 blur-2xl" />
        <svg className="relative h-full w-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
          <circle
            ref={circle}
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke="#ff6b1a"
            strokeWidth="3"
            strokeLinecap="round"
            className="drop-shadow-[0_0_12px_rgba(255,107,26,0.6)]"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="h-14 w-14 text-[#00e676]" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <div
          data-orbit-card
          className="lp-glass absolute -left-[8%] top-[10%] max-w-[140px] p-3 md:left-[-18%]"
        >
          <p className="font-dm text-[10px] font-bold uppercase tracking-wider text-[#00e676]">₹30 charged</p>
        </div>
        <div
          data-orbit-card
          className="lp-glass absolute -right-[6%] top-[28%] max-w-[140px] p-3 md:right-[-14%]"
        >
          <p className="font-dm text-[10px] font-bold text-[#f2f2f0]/85">✓ Arrived safely</p>
        </div>
        <div
          data-orbit-card
          className="lp-glass absolute bottom-[4%] left-1/2 max-w-[200px] -translate-x-1/2 p-3"
        >
          <p className="flex items-center gap-1 font-dm text-[10px] font-semibold text-[#f2f2f0]/80">
            Rate your ride
            <span className="flex text-amber-400">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="h-3 w-3 fill-current" />
              ))}
            </span>
          </p>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-[15%] top-[40%]">
        {confetti.map((c) => (
          <span
            key={c.id}
            className="lp-confetti-piece absolute h-2 w-2 rounded-full"
            style={
              {
                left: c.left,
                top: "60%",
                background: c.color,
                animationDelay: c.delay,
                "--tx": c.tx,
                "--ty": c.ty,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </section>
  );
}
