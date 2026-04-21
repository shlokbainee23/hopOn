import { useId, useState } from "react";
import { motion } from "framer-motion";
import { HoponSlideShell } from "@/components/landing-master/HoponSlideShell";
import { SlideCounter } from "@/components/landing-master/SlideCounter";
import { useSlideDeck } from "@/components/slide-deck/SlideDeckContext";
import { LANDING_SLIDE_COUNT } from "@/constants/landingSlides";
import { prefersReducedMotion } from "@/utils/animations";
import { Car, Check, Link2, MessageCircle, Search } from "lucide-react";

/**
 * Normalized Z-flow: top edge → smooth curve (quadratic) → bottom edge.
 * ViewBox 0–100 aligns with 2×2 grid; single Q avoids kinked cubics.
 */
const FLOW_PATH_D = "M 26 20 L 74 20 Q 50 50 26 78 L 74 78";

/** Base loop ~4.35s; ~15% faster while a step card is hovered */
const PARTICLE_DUR_S = 4.35;
const PARTICLE_HOVER_MULT = 1.15;

const STEPS = [
  {
    title: "Verified instantly with your campus email.",
    desc: "Your @vnrvjiet.in proves you belong on the network.",
    icon: Link2,
    micro: "verify" as const,
  },
  {
    title: "Find or post rides in seconds.",
    desc: "See what’s leaving soon or publish seats when you drive.",
    icon: Search,
    micro: "search" as const,
  },
  {
    title: "Chat, confirm, and track in real time.",
    desc: "Request a seat, message your match, and follow status live.",
    icon: MessageCircle,
    micro: "chat" as const,
  },
  {
    title: "Ride and pay seamlessly.",
    desc: "Transparent per-seat pricing from pickup to drop-off.",
    icon: Car,
    micro: "pay" as const,
  },
] as const;

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.1, delayChildren: 0.08 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.62, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
};

export function S2_HowItWorks() {
  const { current } = useSlideDeck();
  const active = current === 1;
  const reduced = prefersReducedMotion();
  const gradId = useId().replace(/:/g, "");
  const [flowHover, setFlowHover] = useState<number | null>(null);
  const particleDur = flowHover !== null ? PARTICLE_DUR_S / PARTICLE_HOVER_MULT : PARTICLE_DUR_S;

  return (
    <HoponSlideShell
      visualVariant="flow"
      rootClassName="hlm-flow"
      watermark="FLOW"
      watermarkStyle={{ bottom: 8, right: 48, lineHeight: 1 }}
    >
      <SlideCounter index={1} total={LANDING_SLIDE_COUNT} />

      <div
        className="relative z-[10] flex h-full min-h-0 w-full flex-col px-4 pb-16 pt-24 sm:px-8 lg:px-16 xl:px-[90px]"
        style={{ fontFamily: "var(--font-body)" }}
      >
        <div data-enter className="max-w-3xl">
          <p className="text-[11px] uppercase tracking-[4px] text-hopon-text-muted">How it works</p>
          <h2
            className="mt-2 font-extrabold text-hopon-text-primary"
            style={{ fontFamily: "var(--font-display)", fontSize: "clamp(36px,3.8vw,64px)", lineHeight: 1.05 }}
          >
            Four steps.
            <br />
            <span className="text-hopon-text-primary">Zero friction.</span>
          </h2>
          <p className="mt-4 max-w-xl text-[15px] leading-[1.7] text-hopon-text-secondary">
            From first login to your next ride — built for how students actually move.
          </p>
        </div>

        <motion.div
          className="hlm-flow-grid mt-8 grid min-h-0 flex-1 grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-5"
          variants={container}
          initial="hidden"
          animate={active ? "show" : "hidden"}
          data-flow-hover={flowHover ?? undefined}
        >
          <svg
            className="hlm-flow-connect-svg hidden sm:block"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden
          >
            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(255,106,26,0.16)" />
                <stop offset="50%" stopColor="rgba(255,106,26,0.5)" />
                <stop offset="100%" stopColor="rgba(255,106,26,0.2)" />
              </linearGradient>
            </defs>
            <path className="hlm-flow-path-glow" d={FLOW_PATH_D} />
            <path className="hlm-flow-path" d={FLOW_PATH_D} stroke={`url(#${gradId})`} />
            {!reduced && (
              <>
                <circle r="5" className="hlm-flow-particle-trail" fill="rgba(255,106,26,0.18)">
                  <animateMotion
                    key={`trail-${particleDur}`}
                    dur={`${particleDur}s`}
                    repeatCount="indefinite"
                    rotate="auto"
                    path={FLOW_PATH_D}
                    begin={`-${particleDur / 2}s`}
                    calcMode="linear"
                  />
                </circle>
                <circle r="2.6" className="hlm-flow-particle" fill="rgba(255,106,26,0.95)">
                  <animateMotion
                    key={particleDur}
                    dur={`${particleDur}s`}
                    repeatCount="indefinite"
                    rotate="auto"
                    path={FLOW_PATH_D}
                    calcMode="linear"
                  />
                </circle>
              </>
            )}
          </svg>

          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const iconWrapClass =
              s.micro === "search"
                ? "hlm-flow-icon-wrap hlm-flow-micro-search overflow-hidden"
                : "hlm-flow-icon-wrap overflow-visible";

            return (
              <motion.div
                key={s.title}
                variants={item}
                data-flow-step={i}
                onMouseEnter={() => setFlowHover(i)}
                onMouseLeave={() => setFlowHover(null)}
                className="hlm-flow-step glass-card hoverable relative flex gap-4 overflow-hidden rounded-[20px] p-6 sm:p-7"
              >
                <div
                  className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full blur-2xl"
                  style={{ background: "radial-gradient(circle, rgba(255,255,255,0.05), transparent 65%)" }}
                  aria-hidden
                />

                <div className={iconWrapClass}>
                  <Icon
                    className={`relative z-[1] h-6 w-6 ${s.micro === "pay" ? "hlm-flow-pay-icon" : ""}`}
                    strokeWidth={1.75}
                    aria-hidden
                  />
                  {s.micro === "verify" && (
                    <span className="hlm-flow-micro-verify" aria-hidden>
                      <Check className="hlm-flow-micro-verify-icon h-2.5 w-2.5" strokeWidth={3} />
                    </span>
                  )}
                  {s.micro === "chat" && (
                    <span className="hlm-flow-micro-chat" aria-hidden>
                      <span />
                      <span />
                      <span />
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-hopon-text-muted">
                    Step {i + 1}
                  </p>
                  <p className="mt-1.5 text-[17px] font-semibold leading-snug text-hopon-text-primary">{s.title}</p>
                  <p className="mt-2 text-[13px] leading-[1.65] text-hopon-text-muted">{s.desc}</p>
                  {s.micro === "pay" && <div className="hlm-flow-micro-pay max-w-[220px]" aria-hidden />}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </HoponSlideShell>
  );
}
