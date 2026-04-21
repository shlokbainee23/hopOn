import { useId, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { HoponSlideShell } from "@/components/landing-master/HoponSlideShell";
import { LandingTicker } from "@/components/landing-master/LandingTicker";
import { SlideCounter } from "@/components/landing-master/SlideCounter";
import { useSlideDeck } from "@/components/slide-deck/SlideDeckContext";
import { prefersReducedMotion } from "@/utils/animations";
import { LANDING_SLIDE_COUNT } from "@/constants/landingSlides";
import { cn } from "@/utils/cn";
import { MapPin, Navigation2, Users } from "lucide-react";

const springCfg = { stiffness: 56, damping: 22, mass: 0.6 };

/** Route visual: Pickup → route chip → live card (viewBox 0 0 520 360 matches scene) */
const ROUTE_PATH_D =
  "M 128 278 C 92 210 78 120 132 48 C 168 104 248 118 372 158";

/** ~20% faster particle when primary CTA is hovered */
const PARTICLE_DUR_IDLE = 3.5;
const PARTICLE_DUR_CTA = 2.92;

export function S1_Hero() {
  const { goTo } = useSlideDeck();
  const sceneRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const glowPathRef = useRef<SVGPathElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const reduced = prefersReducedMotion();
  const routeGradId = useId().replace(/:/g, "");

  const [ctaHover, setCtaHover] = useState(false);
  const [routeDrawn, setRouteDrawn] = useState(reduced);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, springCfg);
  const sy = useSpring(my, springCfg);

  const rotateX = useTransform(sy, [-0.5, 0.5], [8, -8]);
  const rotateY = useTransform(sx, [-0.5, 0.5], [-10, 10]);

  const onMove = (e: React.MouseEvent) => {
    if (reduced || !sceneRef.current) return;
    const r = sceneRef.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const onVisualMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !visualRef.current) return;
    const r = visualRef.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    visualRef.current.style.setProperty("--hlm-vx", `${x}%`);
    visualRef.current.style.setProperty("--hlm-vy", `${y}%`);
  };

  const onVisualLeave = () => {
    visualRef.current?.style.setProperty("--hlm-vx", "50%");
    visualRef.current?.style.setProperty("--hlm-vy", "50%");
  };

  const slowX = useTransform(sx, (v) => v * 8);
  const slowY = useTransform(sy, (v) => v * 6);
  const fastX = useTransform(sx, (v) => v * 22);
  const fastY = useTransform(sy, (v) => v * 16);
  const headX = useTransform(sx, (v) => v * 5);
  const headY = useTransform(sy, (v) => v * 4);

  /** Stroke-dash draw + glow fade — then enable particle */
  useLayoutEffect(() => {
    if (reduced) return;
    const path = pathRef.current;
    const glow = glowPathRef.current;
    if (!path) return;

    const len = path.getTotalLength();
    path.style.strokeDasharray = `${len}`;
    path.style.strokeDashoffset = `${len}`;

    const tl = gsap.timeline({
      onComplete: () => setRouteDrawn(true),
    });
    tl.to(path, {
      strokeDashoffset: 0,
      duration: 1,
      ease: "power2.out",
    });
    if (glow) {
      tl.fromTo(glow, { opacity: 0 }, { opacity: 0.9, duration: 0.85, ease: "power2.out" }, 0);
    }
    return () => {
      tl.kill();
    };
  }, [reduced]);

  /** Headline lines: stagger y / opacity (slideEntry skips these — no data-enter on lines) */
  useLayoutEffect(() => {
    if (reduced) return;
    const lines = headlineRef.current?.querySelectorAll<HTMLElement>(".hlm-hero-heading-line");
    if (!lines?.length) return;
    gsap.set(lines, { opacity: 0, y: 16 });
    gsap.to(lines, {
      opacity: 1,
      y: 0,
      duration: 0.62,
      stagger: 0.08,
      ease: "power2.out",
      delay: 0.06,
      overwrite: "auto",
    });
    return () => {
      gsap.killTweensOf(lines);
    };
  }, [reduced]);

  /** One subtle light sweep on headline after load */
  useLayoutEffect(() => {
    if (reduced) return;
    const h = headlineRef.current;
    if (!h) return;
    const t = window.setTimeout(() => {
      h.classList.add("hlm-hero-heading--sweep-once");
    }, 900);
    return () => window.clearTimeout(t);
  }, [reduced]);

  const particleDur = ctaHover ? PARTICLE_DUR_CTA : PARTICLE_DUR_IDLE;

  return (
    <HoponSlideShell
      rootClassName="hlm-hero"
      visualVariant="hero"
      watermark="HOPON"
      watermarkClassName="opacity-[0.2]"
      watermarkStyle={{ bottom: -36, right: -16, lineHeight: 1 }}
    >
      <SlideCounter index={0} total={LANDING_SLIDE_COUNT} />

      <div
        ref={sceneRef}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        className={cn(
          "hlm-hero-scene relative z-[10] flex h-full min-h-0 w-full flex-col px-4 pb-[52px] pt-24 sm:px-8 lg:px-16 xl:px-[90px]",
          ctaHover && "hlm-hero-scene--cta-hover",
        )}
      >
        <div className="flex min-h-0 flex-1 flex-col items-stretch gap-6 lg:flex-row lg:items-center lg:gap-10">
          <motion.div
            className="hlm-hero-left flex min-w-0 shrink-0 flex-col py-2 md:py-4 lg:max-w-[min(100%,780px)]"
            style={reduced ? undefined : { x: headX, y: headY }}
          >
            <div className="hlm-hero-content">
              <div
                data-enter
                className="hlm-hero-kicker inline-flex w-fit items-center gap-2 rounded-full border border-hopon-border bg-[rgba(20,16,12,0.88)] px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em]"
                style={{ fontFamily: "var(--font-body)" }}
              >
                <span className="hlm-hero-kicker-dot h-1 w-1 rounded-full" aria-hidden />
                VNRVJIET · Campus only
              </div>

              <h1 ref={headlineRef} className="hlm-hero-heading">
                <span className="hlm-hero-heading-line block">Ride together.</span>
                <span className="hlm-hero-heading-line block">
                  Arrive <span className="hlm-hero-accent">smarter.</span>
                </span>
              </h1>

              <p data-enter className="hlm-hero-subtext">
                Verified campus rides, matched in real time. Your route, your batch — no random strangers.
              </p>
            </div>

            <div data-enter className="hlm-hero-cta-row">
              <Link
                to="/login"
                onMouseEnter={() => setCtaHover(true)}
                onMouseLeave={() => setCtaHover(false)}
                onFocus={() => setCtaHover(true)}
                onBlur={() => setCtaHover(false)}
                className="group hlm-hero-cta hoverable relative inline-grid min-h-[44px] min-w-[178px] place-items-center rounded-full px-8 text-[14px] font-semibold text-hopon-text-primary transition-[transform,box-shadow] duration-[140ms] ease-out"
              >
                <span className="hlm-cta-text--default col-start-1 row-start-1 transition-[opacity,transform] duration-150 ease-out group-hover:pointer-events-none group-hover:opacity-0 group-hover:translate-y-0.5">
                  Open app
                </span>
                <span className="hlm-cta-text--hover col-start-1 row-start-1 opacity-0 transition-[opacity,transform] duration-150 ease-out group-hover:opacity-100">
                  Start riding →
                </span>
              </Link>
              <button
                type="button"
                onClick={() => goTo(1)}
                className="hlm-hero-ghost hoverable inline-flex h-11 items-center rounded-full border border-hopon-border px-7 text-[14px] font-medium text-hopon-text-secondary transition-colors duration-200 hover:border-hopon-border-hover hover:bg-[rgba(26,22,18,0.95)]"
              >
                How it works
              </button>
            </div>

            <p data-enter className="hlm-hero-trust" style={{ fontFamily: "var(--font-body)" }}>
              1,000+ verified students · Campus-only · @vnrvjiet.in
            </p>
          </motion.div>

          <div
            className="relative min-h-[280px] flex-1 lg:min-h-[360px]"
            style={{ perspective: reduced ? undefined : "1200px" }}
          >
            <motion.div
              className="relative mx-auto h-full w-full max-w-[520px] lg:mx-0 lg:ml-auto"
              style={
                reduced
                  ? undefined
                  : {
                      rotateX,
                      rotateY,
                      transformStyle: "preserve-3d",
                    }
              }
            >
              <motion.div
                className="pointer-events-none absolute inset-0 z-[1]"
                style={reduced ? undefined : { x: slowX, y: slowY }}
              >
                <div className="hlm-hero-network" aria-hidden />
                <div className="hlm-hero-noise" aria-hidden />
                <div
                  className="absolute left-1/2 top-1/2 h-[min(90%,320px)] w-[min(90%,320px)] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.35]"
                  style={{
                    background: "radial-gradient(circle, var(--color-ambient-radial), transparent 68%)",
                  }}
                  aria-hidden
                />
              </motion.div>

              <motion.div
                ref={visualRef}
                className="hlm-hero-visual relative z-[2] min-h-[360px] w-full"
                style={reduced ? undefined : { x: fastX, y: fastY }}
                onMouseMove={onVisualMove}
                onMouseLeave={onVisualLeave}
              >
                {!reduced && (
                  <div className="hlm-hero-cursor-glow pointer-events-none absolute inset-0 z-[4]" aria-hidden />
                )}
                <svg
                  className="hlm-hero-route-svg"
                  viewBox="0 0 520 360"
                  preserveAspectRatio="xMidYMid meet"
                  aria-hidden
                >
                  <defs>
                    <linearGradient id={routeGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="rgba(255,106,26,0.2)" />
                      <stop offset="45%" stopColor="rgba(255,106,26,0.65)" />
                      <stop offset="100%" stopColor="rgba(255,106,26,0.25)" />
                    </linearGradient>
                  </defs>
                  <path ref={glowPathRef} className="hlm-hero-route-glow" d={ROUTE_PATH_D} opacity={0} />
                  <path
                    ref={pathRef}
                    className="hlm-hero-route-path"
                    d={ROUTE_PATH_D}
                    stroke={`url(#${routeGradId})`}
                  />
                  {!reduced && routeDrawn && (
                    <>
                      <circle r="8" className="hlm-hero-route-particle-trail" fill="rgba(255,106,26,0.22)">
                        <animateMotion
                          key={`trail-${particleDur}`}
                          dur={`${particleDur}s`}
                          repeatCount="indefinite"
                          rotate="auto"
                          path={ROUTE_PATH_D}
                          begin={`-${particleDur / 2}s`}
                          calcMode="linear"
                        />
                      </circle>
                      <circle r="4" className="hlm-hero-route-particle" fill="rgba(255,106,26,0.9)">
                        <animateMotion
                          key={particleDur}
                          dur={`${particleDur}s`}
                          repeatCount="indefinite"
                          rotate="auto"
                          path={ROUTE_PATH_D}
                          calcMode="linear"
                        />
                      </circle>
                    </>
                  )}
                </svg>

                <motion.div
                  data-enter
                  className="hlm-hero-route-chip hlm-hero-route-chip--active hlm-hero-route-chip--float absolute left-[4%] top-[8%] z-30 flex items-center gap-2 rounded-full border border-hopon-border bg-[rgba(20,16,12,0.9)] px-4 py-2 backdrop-blur-md"
                >
                  <Navigation2 className="h-4 w-4 text-hopon-text-secondary" aria-hidden />
                  <span className="text-[13px] font-semibold text-hopon-text-primary">Miyapur</span>
                  <span className="text-hopon-text-muted">→</span>
                  <span className="text-[13px] font-semibold text-hopon-text-primary">VNR VJIET</span>
                </motion.div>

                <div className="hlm-hero-card-bob absolute right-0 top-[42%] z-20 w-[min(100%,300px)]">
                  <motion.div
                    data-enter
                    className="hlm-hero-card hlm-hero-card--ride glass-card rounded-2xl p-5"
                  >
                    <p className="hlm-hero-live-badge text-[10px] font-medium uppercase tracking-[0.2em] text-hopon-text-muted">
                      Live ride
                    </p>
                    <p className="mt-3 text-[15px] font-semibold leading-snug text-hopon-text-primary">KPHB → VNR</p>
                    <div className="hlm-hero-live-meta mt-3 flex items-center gap-2 text-[12px] text-hopon-text-secondary">
                      <Users className="h-3.5 w-3.5 shrink-0" aria-hidden />
                      <span className="hlm-hero-seat-count">2 seats left · ₹30</span>
                    </div>
                    <div className="hlm-hero-seat-track mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.14]">
                      <div className="hlm-hero-seat-bar h-full w-[62%] rounded-full bg-gradient-to-r from-hopon-primary to-hopon-primary-hover" />
                    </div>
                  </motion.div>
                </div>

                <motion.div
                  data-enter
                  className="hlm-hero-card hlm-hero-card--pickup glass-card absolute bottom-[10%] left-0 z-10 w-[min(100%,260px)] rounded-2xl p-4"
                >
                  <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-hopon-text-muted">
                    <MapPin className="h-3.5 w-3.5 text-hopon-text-secondary" aria-hidden />
                    Pickup
                  </div>
                  <p className="mt-2 text-[14px] font-medium text-hopon-text-primary">Ameerpet Metro</p>
                  <p className="mt-1 text-[12px] text-hopon-text-muted">ETA 12 min · campus verified</p>
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
      <LandingTicker subtle />
    </HoponSlideShell>
  );
}
