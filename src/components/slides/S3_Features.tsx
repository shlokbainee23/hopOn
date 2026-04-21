import { Link } from "react-router-dom";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { AnimatePresence } from "framer-motion";
import { HoponSlideShell } from "@/components/landing-master/HoponSlideShell";
import { SlideCounter } from "@/components/landing-master/SlideCounter";
import { useSlideDeck } from "@/components/slide-deck/SlideDeckContext";
import { LANDING_SLIDE_COUNT } from "@/constants/landingSlides";
import { Check, ChevronLeft, ChevronRight, IndianRupee, Shield, Zap } from "lucide-react";

const PILLARS = [
  {
    kicker: "Trust",
    title: "Campus-only. No strangers.",
    desc: "Every ride is verified with campus email — only students, no random matches.",
    Icon: Shield,
    visual: "trust" as const,
  },
  {
    kicker: "Speed",
    title: "Find rides in seconds.",
    desc: "Live listings, instant matches, and real-time updates — no waiting around.",
    Icon: Zap,
    visual: "speed" as const,
  },
  {
    kicker: "Clarity",
    title: "Everything is clear.",
    desc: "See routes, prices, and seat availability upfront — no surprises.",
    Icon: IndianRupee,
    visual: "clarity" as const,
  },
] as const;

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.1, delayChildren: 0.06 },
  },
};

const item = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.62, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
};

export function S3_Features() {
  const { current } = useSlideDeck();
  const active = current === 2;
  const [idx, setIdx] = useState(0);
  const [dir, setDir] = useState<-1 | 1>(1);

  const pillar = useMemo(() => PILLARS[idx], [idx]);

  const go = (next: number) => {
    const total = PILLARS.length;
    const n = ((next % total) + total) % total;
    setDir(n === idx ? dir : n > idx ? 1 : -1);
    setIdx(n);
  };

  return (
    <HoponSlideShell
      visualVariant="features"
      rootClassName="hlm-features"
      watermark="FEATURES"
      watermarkStyle={{ bottom: 10, left: 46, lineHeight: 1 }}
    >
      <SlideCounter index={2} total={LANDING_SLIDE_COUNT} />

      <div
        className="relative z-[10] flex h-full min-h-0 w-full flex-col px-4 pb-14 pt-24 sm:px-8 lg:px-16 xl:px-[90px]"
        style={{ fontFamily: "var(--font-body)" }}
      >
        <div data-enter className="hlm-features-left relative mx-auto w-full max-w-[900px]">
          <p className="text-[11px] uppercase tracking-[4px] text-hopon-text-muted">What you get</p>
          <h2
            className="mt-3 font-extrabold text-hopon-text-primary"
            style={{ fontFamily: "var(--font-display)", fontSize: "clamp(32px,3.1vw,56px)", lineHeight: 1 }}
          >
            Built for campus.
            <br />
            <span className="text-hopon-text-primary">Shipped</span> like a product.
          </h2>
          <p className="mt-5 max-w-2xl text-[15px] leading-[1.7] text-hopon-text-secondary">
            Every pillar is designed for trust, speed, and clarity — not generic carpool noise.
          </p>
        </div>

        <div className="mt-14 flex min-h-0 flex-1 flex-col items-center justify-center">
          <motion.div
            className="hlm-features-stack hlm-features-spotlight w-full max-w-[900px]"
            variants={container}
            initial="hidden"
            animate={active ? "show" : "hidden"}
          >
            <div className="relative">
              <button
                type="button"
                className="hlm-features-arrow hlm-features-arrow--left"
                onClick={() => go(idx - 1)}
                aria-label="Previous feature"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden />
              </button>
              <button
                type="button"
                className="hlm-features-arrow hlm-features-arrow--right"
                onClick={() => go(idx + 1)}
                aria-label="Next feature"
              >
                <ChevronRight className="h-5 w-5" aria-hidden />
              </button>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={pillar.kicker}
                  variants={item}
                  custom={dir}
                  initial={{ opacity: 0, x: dir * 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: dir * -24 }}
                  transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                  data-pillar={idx}
                  className="hlm-features-pillar glass-card hoverable group relative w-full overflow-hidden rounded-[22px] p-6 sm:p-7 lg:p-8"
                >
                  <div
                    className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full opacity-[0.3] blur-3xl transition-opacity group-hover:opacity-50"
                    style={{ background: "radial-gradient(circle, rgba(255,106,26,0.12), transparent 65%)" }}
                    aria-hidden
                  />

                  <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start">
                    <div className="hlm-features-pillar-icon">
                      <pillar.Icon className="h-6 w-6" strokeWidth={1.65} aria-hidden />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[rgba(255,106,26,0.88)]">
                        {pillar.kicker}
                      </p>
                      <h3 className="mt-2.5 text-[17px] font-semibold leading-snug tracking-tight text-hopon-text-primary sm:text-[18px]">
                        {pillar.title}
                      </h3>
                      <p className="mt-2.5 text-[13px] leading-[1.65] text-hopon-text-muted">{pillar.desc}</p>
                    </div>
                  </div>

                  {pillar.visual === "trust" && (
                    <div className="hlm-features-visual mt-6 flex flex-wrap items-center justify-between gap-4">
                      <span
                        className="rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-hopon-text-secondary"
                        style={{ fontFamily: "var(--font-body)" }}
                      >
                        Campus verified
                      </span>
                      <Check
                        className="hlm-features-trust-check h-5 w-5 shrink-0 text-hopon-primary"
                        strokeWidth={2.5}
                        aria-hidden
                      />
                    </div>
                  )}

                  {pillar.visual === "speed" && (
                    <div className="hlm-features-visual mt-6">
                      <div className="hlm-features-speed-bars">
                        <span aria-hidden />
                        <span aria-hidden />
                        <span aria-hidden />
                      </div>
                      <div className="hlm-features-speed-shimmer" aria-hidden />
                      <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.14em] text-hopon-text-muted">
                        Live activity
                      </p>
                    </div>
                  )}

                  {pillar.visual === "clarity" && (
                    <div className="hlm-features-visual mt-6 space-y-3">
                      <div className="flex items-center justify-between gap-3 text-[13px] font-semibold text-hopon-text-primary">
                        <span>KPHB</span>
                        <span className="text-hopon-text-muted" aria-hidden>
                          →
                        </span>
                        <span>Campus</span>
                      </div>
                      <div className="hlm-features-clarity-track">
                        <div className="hlm-features-clarity-fill" aria-hidden />
                      </div>
                      <p className="text-[11px] leading-relaxed text-hopon-text-muted">2 seats · ₹30 · leaving in 12 min</p>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div data-enter className="mt-7 flex flex-col items-center gap-3">
              <p className="text-[12px] tracking-[2px] text-hopon-text-muted">Verified · Cashless · Tracked</p>
              <Link
                to="/login"
                className="hlm-features-cta btn-orange hoverable inline-flex h-9 items-center justify-center rounded-full px-6 text-[13px] font-semibold"
              >
                Open app →
              </Link>
            </div>

            <div className="hlm-features-dots mt-4">
              {PILLARS.map((p, i) => (
                <button
                  key={p.kicker}
                  type="button"
                  className={i === idx ? "hlm-nav-dot hlm-nav-dot--active" : "hlm-nav-dot"}
                  aria-label={`Go to ${p.kicker}`}
                  aria-current={i === idx ? "true" : undefined}
                  onClick={() => go(i)}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </HoponSlideShell>
  );
}
