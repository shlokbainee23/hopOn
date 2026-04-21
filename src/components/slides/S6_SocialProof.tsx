import { useEffect, useRef } from "react";
import { useSlideDeck } from "@/components/slide-deck/SlideDeckContext";
import { HoponSlideShell } from "@/components/landing-master/HoponSlideShell";
import { SlideCounter } from "@/components/landing-master/SlideCounter";
import { animateCountUpText } from "@/utils/hoponLandingAnimations";

const STATS = [
  { key: "rides", end: 1200, format: (n: number) => `${n.toLocaleString("en-IN")}+` },
  { key: "saved", end: 36000, format: (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}` },
  { key: "rating", end: 4.9, format: (n: number) => `${n.toFixed(1)}★` },
  { key: "riders", end: 340, format: (n: number) => `${Math.round(n)}+` },
] as const;

const TESTIMONIALS = [
  {
    initials: "PS",
    name: "Priya S.",
    year: "CSE · 3rd year",
    quote:
      "Got a ride from Miyapur to VNR for ₹30. The auto would've cost ₹100. This is exactly what we needed.",
    ring: "border-[rgba(255,140,60,0.42)] bg-[rgba(255,122,47,0.16)] text-[#FF7A2F]",
  },
  {
    initials: "RK",
    name: "Rohit K.",
    year: "ECE · 2nd year",
    quote:
      "Matched in under 2 minutes. The driver was literally my own batchmate from ECE. Couldn't believe it.",
    ring: "border-[rgba(232,168,120,0.4)] bg-[rgba(232,168,120,0.14)] text-[#E8A878]",
  },
  {
    initials: "SM",
    name: "Sneha M.",
    year: "IT · 4th year",
    quote:
      "Finally a safe way to commute. My parents were always worried — now they know every ride is verified.",
    ring: "border-[rgba(74,210,149,0.38)] bg-[rgba(74,210,149,0.12)] text-[#4AD295]",
  },
];

export function S6_SocialProof() {
  const { current } = useSlideDeck();
  const active = current === 5;
  const ran = useRef(false);
  const refs = [useRef<HTMLParagraphElement>(null), useRef<HTMLParagraphElement>(null), useRef<HTMLParagraphElement>(null), useRef<HTMLParagraphElement>(null)];

  useEffect(() => {
    if (!active) {
      ran.current = false;
      return;
    }
    if (ran.current) return;
    ran.current = true;
    STATS.forEach((s, i) => {
      const el = refs[i].current;
      if (!el) return;
      animateCountUpText(el, s.end, 1800, s.format);
    });
  }, [active]);

  return (
    <HoponSlideShell
      visualVariant="social"
      overlayStyle={{
        background: "linear-gradient(180deg, rgba(8,7,10,0.78) 0%, rgba(10,9,11,0.74) 100%)",
      }}
      watermark="TRUST"
      watermarkStyle={{ bottom: 24, left: 48, lineHeight: 1 }}
    >
      <SlideCounter index={5} />
      <div
        className="relative z-[10] flex h-full w-full min-h-0 flex-col px-[90px] pb-14 pt-12"
        style={{ fontFamily: "var(--font-body)" }}
      >
        <div
          data-enter
          className="grid h-[38%] min-h-[200px] shrink-0 grid-cols-4 gap-4 pb-6"
        >
          {[
            { label: "RIDES COMPLETED", sub: "on HopOn" },
            { label: "SAVED BY STUDENTS", sub: "estimated" },
            { label: "AVERAGE RATING", sub: "out of 5" },
            { label: "ACTIVE RIDERS", sub: "this month" },
          ].map((meta, i) => (
            <div
              key={meta.label}
              className="glass-card flex h-full min-h-0 flex-col justify-center px-8 py-7"
            >
              <p className="text-[11px] uppercase tracking-[2px] text-[var(--muted)]">{meta.label}</p>
              <p
                ref={refs[i]}
                className="mt-2.5 text-[56px] font-extrabold leading-none text-[#FF7A2F]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {i === 2 ? "0.0★" : "0"}
              </p>
              <div className="mt-3 h-0.5 w-10 rounded-sm bg-[#FF7A2F]" />
              <p className="mt-2 text-[11px] text-[var(--faint)]">{meta.sub}</p>
            </div>
          ))}
        </div>

        <div data-enter className="grid min-h-0 flex-1 grid-cols-3 gap-4">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.initials}
              className="glass-card hoverable flex min-h-0 min-w-0 flex-col p-7 transition-[border-color] duration-300 hover:border-[rgba(255,140,60,0.32)]"
            >
              <div className="flex items-center gap-3.5">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 text-[15px] font-semibold ${t.ring}`}
                >
                  {t.initials}
                </div>
                <div>
                  <p className="text-[14px] font-medium text-white">{t.name}</p>
                  <p className="text-[12px] text-[var(--muted)]">{t.year}</p>
                </div>
              </div>
              <p className="mt-1 text-[15px] text-[#FF7A2F]">★★★★★</p>
              <div className="my-4 h-px w-full bg-white/[0.07]" />
              <p className="min-h-0 flex-1 text-[15px] leading-[1.7] text-[rgba(255,240,220,0.78)]">
                “{t.quote}”
              </p>
            </div>
          ))}
        </div>
      </div>
    </HoponSlideShell>
  );
}
