import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ensureGsapPlugins, prefersReducedMotion } from "@/utils/animations";

const steps = [
  { title: "Set your route & time", sub: "30 seconds" },
  { title: "Publish your listing", sub: "One tap" },
  { title: "Earn per seat", sub: "Auto-calculated" },
];

function useTypewriter(full: string, active: boolean, speed = 42) {
  const [text, setText] = useState("");

  useEffect(() => {
    if (!active) return;
    if (prefersReducedMotion()) {
      setText(full);
      return;
    }
    setText("");
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setText(full.slice(0, i));
      if (i >= full.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [active, full, speed]);

  return text;
}

export function OfferRide({ active = true }: { active?: boolean }) {
  const section = useRef<HTMLElement>(null);
  const played = useRef(false);
  const [phase, setPhase] = useState(() => (prefersReducedMotion() ? 4 : 0));

  const fromText = useTypewriter("Miyapur", phase >= 1, 38);
  const toText = useTypewriter("VNR VJIET", phase >= 2, 32);
  const priceText = useTypewriter("₹30/seat", phase >= 3, 45);

  useEffect(() => {
    if (!active || !section.current || prefersReducedMotion()) return;
    if (played.current) return;
    played.current = true;
    ensureGsapPlugins();
    const q = gsap.utils.selector(section.current);
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.fromTo(
      q("[data-offer-left] > *"),
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, stagger: 0.1, duration: 0.75 },
    ).fromTo(
      q("[data-offer-form]"),
      { opacity: 0, x: 40 },
      {
        opacity: 1,
        x: 0,
        duration: 0.9,
        onComplete: () => setPhase(1),
      },
      "-=0.35",
    );
    return () => {
      tl.kill();
    };
  }, [active]);

  useEffect(() => {
    if (phase === 1 && fromText === "Miyapur") {
      const t = window.setTimeout(() => setPhase(2), 400);
      return () => clearTimeout(t);
    }
  }, [phase, fromText]);

  useEffect(() => {
    if (phase === 2 && toText === "VNR VJIET") {
      const t = window.setTimeout(() => setPhase(3), 400);
      return () => clearTimeout(t);
    }
  }, [phase, toText]);

  useEffect(() => {
    if (phase === 3 && priceText === "₹30/seat") {
      const t = window.setTimeout(() => setPhase(4), 500);
      return () => clearTimeout(t);
    }
  }, [phase, priceText]);

  return (
    <section
      id="offer"
      ref={section}
      className="relative flex min-h-full w-full flex-col overflow-hidden bg-[#090910] px-6 py-24 md:min-h-[100dvh] lg:flex-row lg:items-center lg:px-12"
    >
      <div className="pointer-events-none absolute inset-0 lp-grid-bg opacity-60" />

      <div data-offer-left className="relative z-10 flex w-full flex-col justify-center lg:w-1/2 lg:pr-10">
        <p className="font-dm text-xs font-semibold uppercase tracking-[0.2em] text-[#f2f2f0]/40">For drivers</p>
        <h2 className="mt-4 font-syne text-[clamp(2rem,4vw,3.5rem)] font-bold leading-[1.05] tracking-[-0.03em] text-[#f2f2f0]">
          Going anyway?
          <br />
          <span className="bg-gradient-to-r from-[#ff6b1a] to-[#ffc078] bg-clip-text text-transparent">
            Take someone with you.
          </span>
        </h2>
        <p className="mt-5 max-w-md font-dm text-sm leading-relaxed text-[#f2f2f0]/55">
          Offer your empty seats, split the fuel cost, and make someone&apos;s commute easier.
        </p>

        <ol className="relative mt-10 space-y-6 pl-1">
          <div className="absolute left-[15px] top-3 bottom-3 w-px bg-gradient-to-b from-[#ff6b1a]/60 via-[#ff6b1a]/20 to-transparent" />
          {steps.map((s, i) => (
            <li key={s.title} className="relative flex gap-4 pl-10">
              <span className="absolute left-0 top-1 flex h-8 w-8 items-center justify-center rounded-full border border-[#ff6b1a]/40 bg-[#ff6b1a]/10 font-dm text-xs font-bold text-[#ff6b1a]">
                {i + 1}
              </span>
              <div>
                <p className="font-dm text-sm font-semibold text-[#f2f2f0]">{s.title}</p>
                <p className="font-dm text-xs text-[#f2f2f0]/45">{s.sub}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="relative z-10 mt-14 flex w-full flex-1 items-center justify-center lg:mt-0">
        <div data-offer-form className="lp-glass lp-orange-glow-shadow w-full max-w-md p-6 md:p-8">
          <p className="font-dm text-xs font-semibold uppercase tracking-wider text-[#f2f2f0]/45">Offer a ride</p>
          <div className="mt-5 space-y-4">
            <div>
              <label className="font-dm text-[10px] uppercase tracking-wider text-[#f2f2f0]/35">From</label>
              <div className="mt-1.5 min-h-[44px] rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 font-dm text-sm text-[#f2f2f0]">
                {fromText}
                {phase === 1 && fromText.length < "Miyapur".length && (
                  <span className="animate-pulse text-[#ff6b1a]">|</span>
                )}
              </div>
            </div>
            <div>
              <label className="font-dm text-[10px] uppercase tracking-wider text-[#f2f2f0]/35">To</label>
              <div className="mt-1.5 min-h-[44px] rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 font-dm text-sm text-[#f2f2f0]">
                {toText}
                {phase === 2 && toText.length < "VNR VJIET".length && (
                  <span className="animate-pulse text-[#ff6b1a]">|</span>
                )}
              </div>
            </div>
            <div>
              <label className="font-dm text-[10px] uppercase tracking-wider text-[#f2f2f0]/35">Price</label>
              <div className="mt-1.5 min-h-[44px] rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 font-dm text-sm font-semibold text-[#ff6b1a]">
                {priceText}
                {phase === 3 && priceText.length < "₹30/seat".length && (
                  <span className="animate-pulse text-[#ff6b1a]">|</span>
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            className={`lp-orange-glow-shadow mt-6 w-full rounded-full py-3.5 font-dm text-sm font-bold text-white transition ${
              phase >= 4 ? "animate-pulse bg-[#ff6b1a] shadow-[0_0_32px_rgba(255,107,26,0.45)]" : "bg-[#ff6b1a]/40"
            }`}
            data-cursor-hover
          >
            Publish Ride
          </button>
        </div>
      </div>
    </section>
  );
}
