import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { CINEMATIC_SCENES } from "./sceneConfig";

gsap.registerPlugin(ScrollTrigger);

const SCROLL_END = "+=5000";

/**
 * Scroll-driven product film: ONE pinned viewport, ONE master timeline, scrubbed.
 * Six full-bleed layers (absolute / inset-0) — no section layout, no cards, no grids.
 */
export function CinematicExperience() {
  const { isAuthenticated } = useAuth();
  const pinRef = useRef<HTMLElement>(null);

  const s1Ref = useRef<HTMLDivElement>(null);
  const s1ZoomRef = useRef<HTMLDivElement>(null);

  const s2Ref = useRef<HTMLDivElement>(null);

  const s3Ref = useRef<HTMLDivElement>(null);
  const s3DepthRef = useRef<HTMLDivElement>(null);

  const s4Ref = useRef<HTMLDivElement>(null);
  const s4HudRef = useRef<HTMLDivElement>(null);

  const s5Ref = useRef<HTMLDivElement>(null);
  const s5MoveRef = useRef<HTMLDivElement>(null);

  const s6Ref = useRef<HTMLDivElement>(null);
  const s6BlackRef = useRef<HTMLDivElement>(null);
  const s6LogoRef = useRef<HTMLDivElement>(null);

  const [c1, c2, c3, c4, c5, c6] = CINEMATIC_SCENES;

  useLayoutEffect(() => {
    const pin = pinRef.current;
    if (!pin) return;

    const prefersReduced =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      gsap.set(
        [s1Ref.current, s2Ref.current, s3Ref.current, s4Ref.current, s5Ref.current, s6Ref.current].filter(Boolean),
        { clearProps: "all" },
      );
      return;
    }

    const s1 = s1Ref.current;
    const s1Zoom = s1ZoomRef.current;
    const s2 = s2Ref.current;
    const s3 = s3Ref.current;
    const s3Depth = s3DepthRef.current;
    const s4 = s4Ref.current;
    const s4Hud = s4HudRef.current;
    const s5 = s5Ref.current;
    const s5Move = s5MoveRef.current;
    const s6 = s6Ref.current;
    const s6Black = s6BlackRef.current;
    const s6Logo = s6LogoRef.current;

    if (!s1 || !s1Zoom || !s2 || !s3 || !s3Depth || !s4 || !s4Hud || !s5 || !s5Move || !s6 || !s6Black || !s6Logo) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(s1, { autoAlpha: 0 });
      gsap.set(s1Zoom, { scale: 1, transformOrigin: "50% 50%" });
      gsap.set(s2, { yPercent: 100 });
      gsap.set(s3, { autoAlpha: 0 });
      gsap.set(s3Depth, { scale: 0.86, transformOrigin: "50% 55%" });
      gsap.set(s4, { autoAlpha: 0 });
      gsap.set(s4Hud, { autoAlpha: 0, y: 16 });
      gsap.set(s5, { autoAlpha: 0 });
      gsap.set(s5Move, { xPercent: 0 });
      gsap.set(s6, { autoAlpha: 0 });
      gsap.set(s6Black, { autoAlpha: 0 });
      gsap.set(s6Logo, { autoAlpha: 0, scale: 0.92, transformOrigin: "50% 50%" });

      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: pin,
          start: "top top",
          end: SCROLL_END,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // —— Scene 1: fade in + zoom 1 → 1.1 (overlapping motion on bg layer)
      tl.fromTo(s1, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 }, 0);
      tl.fromTo(s1Zoom, { scale: 1 }, { scale: 1.1, duration: 1.35 }, 0);

      // —— Scene 2: slides up while Scene 1 dissolves (overlap, no hard cut)
      tl.to(s1, { autoAlpha: 0, duration: 1.05 }, "-=0.38");
      tl.fromTo(s2, { yPercent: 100 }, { yPercent: 0, duration: 1.3 }, "<0.22");

      // —— Scene 3: depth — scale up + prior layer drifts out
      tl.to(s2, { autoAlpha: 0, yPercent: -14, duration: 0.95 }, "-=0.42");
      tl.fromTo(s3, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45 }, "<0.28");
      tl.fromTo(s3Depth, { scale: 0.86 }, { scale: 1.12, duration: 1.2 }, "<0.12");

      // —— Scene 4: base cut + minimal HUD overlay fades in (typography only)
      tl.to(s3, { autoAlpha: 0, duration: 0.72 }, "-=0.32");
      tl.fromTo(s4, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.55 }, "<0.28");
      tl.to(s4Hud, { autoAlpha: 1, y: 0, duration: 0.95 }, "<0.18");

      // —— Scene 5: horizontal drift (x) on a single moving layer
      tl.to(s4, { autoAlpha: 0, duration: 0.65 }, "-=0.22");
      tl.fromTo(s5, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45 }, "<0.2");
      tl.fromTo(s5Move, { xPercent: 0 }, { xPercent: -26, duration: 1.65 }, "<0.08");

      // —— Scene 6: fade to black + logo
      tl.to(s5, { autoAlpha: 0, duration: 0.78 }, "-=0.28");
      tl.fromTo(s6, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.42 }, "<0.18");
      tl.fromTo(s6Black, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.15 }, "<0.12");
      tl.fromTo(s6Logo, { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, duration: 1.05 }, "-=0.62");
    }, pin);

    const onResize = () => {
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      ctx.revert();
    };
  }, []);

  const copyCls =
    "pointer-events-none absolute bottom-[18%] left-6 right-6 max-w-[min(92vw,40rem)] md:bottom-[20%] md:left-16";

  return (
    <section
      ref={pinRef}
      className="relative h-screen w-full overflow-hidden bg-black"
      aria-label="HopOn cinematic scroll experience"
    >
      {/* Single stack — all scenes are layers inside ONE container */}
      <div className="relative h-full w-full">
        {/* Scene 1 */}
        <div
          ref={s1Ref}
          className="absolute inset-0 z-[10] h-full w-full overflow-hidden"
          data-scene="1"
        >
          <div
            ref={s1ZoomRef}
            className="absolute inset-0 -z-10 scale-100 will-change-transform"
            style={{ background: c1.gradient }}
          />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_55%_at_50%_-15%,rgba(255,255,255,0.08),transparent)]" />
          <div className="pointer-events-none absolute inset-0 opacity-[0.04] mix-blend-overlay cinematic-grain" />
          <div className={copyCls}>
            <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-zinc-500">{c1.kicker}</p>
            <h2 className="font-sans mt-3 text-[clamp(2rem,6vw,4rem)] font-semibold leading-[1.02] tracking-[-0.02em] text-white">
              {c1.title}
            </h2>
            <p className="hopon-body mt-4 max-w-xl md:text-[15px]">{c1.subtitle}</p>
          </div>
        </div>

        {/* Scene 2 */}
        <div ref={s2Ref} className="absolute inset-0 z-[20] h-full w-full overflow-hidden" data-scene="2">
          <div className="absolute inset-0 -z-10 scale-[1.06]" style={{ background: c2.gradient }} />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_55%_at_50%_-15%,rgba(255,255,255,0.08),transparent)]" />
          <div className="pointer-events-none absolute inset-0 opacity-[0.04] mix-blend-overlay cinematic-grain" />
          <div className={copyCls}>
            <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-zinc-500">{c2.kicker}</p>
            <h2 className="font-sans mt-3 text-[clamp(2rem,6vw,4rem)] font-semibold leading-[1.02] tracking-[-0.02em] text-white">
              {c2.title}
            </h2>
            <p className="hopon-body mt-4 max-w-xl md:text-[15px]">{c2.subtitle}</p>
          </div>
        </div>

        {/* Scene 3 — depth on inner wrapper */}
        <div ref={s3Ref} className="absolute inset-0 z-[30] h-full w-full overflow-hidden" data-scene="3">
          <div ref={s3DepthRef} className="absolute inset-0 will-change-transform">
            <div className="absolute inset-0 -z-10" style={{ background: c3.gradient }} />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_55%_at_50%_-15%,rgba(255,255,255,0.08),transparent)]" />
            <div className="pointer-events-none absolute inset-0 opacity-[0.04] mix-blend-overlay cinematic-grain" />
            <div className={copyCls}>
              <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-zinc-500">{c3.kicker}</p>
              <h2 className="font-sans mt-3 text-[clamp(2rem,6vw,4rem)] font-semibold leading-[1.02] tracking-[-0.02em] text-white">
                {c3.title}
              </h2>
              <p className="hopon-body mt-4 max-w-xl md:text-[15px]">{c3.subtitle}</p>
            </div>
          </div>
        </div>

        {/* Scene 4 — overlay HUD (minimal, absolute — not a card) */}
        <div ref={s4Ref} className="absolute inset-0 z-[40] h-full w-full overflow-hidden" data-scene="4">
          <div className="absolute inset-0 -z-10" style={{ background: c4.gradient }} />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_55%_at_50%_-15%,rgba(255,255,255,0.06),transparent)]" />
          <div className="pointer-events-none absolute inset-0 opacity-[0.04] mix-blend-overlay cinematic-grain" />
          <div ref={s4HudRef} className="pointer-events-none absolute left-6 top-[22%] md:left-16">
            <p className="max-w-[90vw] font-mono text-[10px] font-medium uppercase tracking-[0.5em] text-brand-400/90 md:text-xs">
              {c4.hud}
            </p>
          </div>
          <div className={copyCls}>
            <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-zinc-500">{c4.kicker}</p>
            <h2 className="font-sans mt-3 text-[clamp(2rem,6vw,4rem)] font-semibold leading-[1.02] tracking-[-0.02em] text-white">
              {c4.title}
            </h2>
            <p className="hopon-body mt-4 max-w-xl md:text-[15px]">{c4.subtitle}</p>
          </div>
        </div>

        {/* Scene 5 — horizontal layer */}
        <div ref={s5Ref} className="absolute inset-0 z-[50] h-full w-full overflow-hidden" data-scene="5">
          <div ref={s5MoveRef} className="absolute inset-0 h-full min-w-[140%] will-change-transform">
            <div className="absolute inset-0 -z-10" style={{ background: c5.gradient }} />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_55%_at_50%_-15%,rgba(255,255,255,0.08),transparent)]" />
            <div className="pointer-events-none absolute inset-0 opacity-[0.04] mix-blend-overlay cinematic-grain" />
            <div className={copyCls}>
              <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-zinc-500">{c5.kicker}</p>
              <h2 className="font-sans mt-3 text-[clamp(2rem,6vw,4rem)] font-semibold leading-[1.02] tracking-[-0.02em] text-white">
                {c5.title}
              </h2>
              <p className="hopon-body mt-4 max-w-xl md:text-[15px]">{c5.subtitle}</p>
            </div>
          </div>
        </div>

        {/* Scene 6 — black + mark */}
        <div ref={s6Ref} className="absolute inset-0 z-[60] h-full w-full overflow-hidden" data-scene="6">
          <div className="absolute inset-0 -z-10" style={{ background: c6.gradient }} />
          <div
            ref={s6BlackRef}
            className="absolute inset-0 z-10 bg-black will-change-[opacity]"
            aria-hidden
          />
          <div
            ref={s6LogoRef}
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 px-6 text-center"
          >
            <p className="font-sans text-4xl font-semibold tracking-[-0.02em] text-white md:text-6xl">HopOn</p>
            <p className="hopon-body-sm max-w-md hopon-text-muted">{c6.subtitle}</p>
          </div>

          <div className="pointer-events-auto absolute bottom-[14%] left-6 right-6 z-30 flex max-w-xl flex-col gap-4 md:bottom-[16%] md:left-16 md:right-auto">
            <div className="flex flex-wrap gap-3">
              {isAuthenticated ? (
                <Link
                  to="/find"
                  className="inline-flex items-center justify-center rounded-full bg-brand-500 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:bg-brand-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400"
                >
                  Open app
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="inline-flex items-center justify-center rounded-full bg-brand-500 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:bg-brand-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400"
                  >
                    Join HopOn
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-white/25 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/40"
                  >
                    Log in
                  </Link>
                </>
              )}
            </div>
            <p className="hopon-body-sm max-w-lg !text-xs hopon-text-muted">
              Campus access with your <span className="text-[rgba(255,255,255,0.65)]">@vnrvjiet.in</span> identity.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
