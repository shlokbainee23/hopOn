import { useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useSlideDeck } from "@/components/slide-deck/SlideDeckContext";
import { HoponSlideShell } from "@/components/landing-master/HoponSlideShell";
import { SlideCounter } from "@/components/landing-master/SlideCounter";
import { LANDING_SLIDE_COUNT } from "@/constants/landingSlides";

export function S6_FinalCTA() {
  const { current, total } = useSlideDeck();
  const lastIndex = total - 1;
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const trustRef = useRef<HTMLParagraphElement>(null);
  const ran = useRef(false);

  const dots = useMemo(() => {
    return Array.from({ length: 200 }, (_, i) => {
      const pulse = Math.random() < 0.15;
      const delay = Math.random() * 8;
      return { key: i, pulse, delay };
    });
  }, []);

  useEffect(() => {
    const els = [headlineRef.current, subRef.current, trustRef.current].filter(Boolean);

    if (current !== lastIndex) {
      ran.current = false;
      els.forEach((el) => {
        if (el) gsap.set(el, { opacity: 0, y: 14 });
      });
      return;
    }

    if (ran.current) return;
    ran.current = true;

    if (headlineRef.current) {
      gsap.fromTo(
        headlineRef.current,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.75, ease: "power2.out", delay: 0.08 },
      );
    }
    if (subRef.current) {
      gsap.fromTo(
        subRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power2.out", delay: 0.22 },
      );
    }
    if (trustRef.current) {
      gsap.fromTo(
        trustRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.65, ease: "power2.out", delay: 0.36 },
      );
    }
  }, [current, lastIndex]);

  return (
    <HoponSlideShell
      visualVariant="cta"
      overlayStyle={{
        background:
          "radial-gradient(ellipse at 50% 42%, rgba(10,9,11,0.5) 0%, rgba(12,10,10,0.72) 52%, rgba(10,9,11,0.82) 100%)",
      }}
      watermark="START"
      watermarkClassName="left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
      watermarkStyle={{ transform: "translate(-50%, -50%) rotate(-8deg)", opacity: 0.22 }}
    >
      <SlideCounter index={5} total={LANDING_SLIDE_COUNT} />

      <div
        className="pointer-events-none absolute inset-0 z-[4]"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(20, 1fr)",
          gridTemplateRows: "repeat(10, 1fr)",
          padding: "max(6vh, 48px) max(24px, env(safe-area-inset-right)) 12vh max(24px, env(safe-area-inset-left))",
          gap: 0,
        }}
        aria-hidden
      >
        {dots.map((d) => (
          <span
            key={d.key}
            className="m-auto block rounded-full bg-[rgba(255,220,200,0.06)]"
            style={{
              width: 2,
              height: 2,
              animation: d.pulse ? `hlm-city-light 4s ease-in-out ${d.delay}s infinite` : undefined,
            }}
          />
        ))}
      </div>

      <div
        className="pointer-events-none absolute bottom-[-80px] left-1/2 z-[5] h-[400px] w-[800px] max-w-[95vw] -translate-x-1/2 rounded-full"
        style={{
          background: "radial-gradient(ellipse, rgba(255,106,26,0.05) 0%, transparent 65%)",
          animation: "hlm-glow-breathe 5s ease-in-out infinite",
        }}
      />
      <div
        className="pointer-events-none absolute bottom-[-120px] left-1/2 z-[5] h-[520px] w-[min(980px,95vw)] -translate-x-1/2 rounded-full blur-2xl"
        style={{
          background: "radial-gradient(ellipse, rgba(255,106,26,0.05) 0%, transparent 62%)",
        }}
        aria-hidden
      />

      <div
        className="relative z-[15] h-full w-full px-4 pb-10 pt-24 sm:px-8 lg:px-16 xl:px-[90px]"
        style={{ fontFamily: "var(--font-body)" }}
      >
        <div
          data-enter
          className="glass-card hoverable absolute left-4 top-20 hidden rounded-full px-4 py-2 text-[11px] font-semibold text-hopon-text-secondary sm:left-8 sm:top-24 sm:block xl:left-[52px]"
        >
          <span className="inline-flex items-center gap-1.5">
            <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden>
              <path
                d="M10 18s7-4.35 7-10a7 7 0 1 0-14 0c0 5.65 7 10 7 10Z"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <circle cx="10" cy="9" r="2" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            VNR VJIET Campus
          </span>
        </div>
        <div
          data-enter
          className="glass-card hoverable absolute right-4 top-20 hidden items-center gap-2 rounded-full border border-hopon-success/35 bg-hopon-success/10 px-4 py-2 text-[11px] font-medium text-hopon-success sm:right-8 sm:top-24 sm:flex xl:right-[52px]"
        >
          <span className="pulse-dot" />
          Live rides now
        </div>
        <p
          data-enter
          className="absolute bottom-6 left-4 hidden text-[11px] tracking-[2px] text-hopon-text-muted sm:left-8 sm:block xl:left-[52px]"
        >
          Verified · Cashless · Tracked
        </p>
        <p
          data-enter
          className="absolute bottom-6 right-4 hidden text-[11px] text-hopon-text-muted sm:right-8 sm:block xl:right-[52px]"
        >
          @vnrvjiet students only
        </p>
        <p
          data-enter
          className="absolute bottom-4 left-1/2 w-[min(90vw,20rem)] -translate-x-1/2 text-center text-[10px] text-hopon-text-muted sm:hidden"
        >
          Verified · Cashless · @vnrvjiet students only
        </p>
        <p
          data-enter
          className="absolute bottom-2 left-1/2 hidden -translate-x-1/2 text-center text-[10px] text-hopon-text-muted sm:block"
        >
          Use arrow keys or wheel to revisit any slide
        </p>

        <div
          className="pointer-events-none absolute inset-0 z-[5]"
          style={{
            background:
              "radial-gradient(ellipse at 50% 52%, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.38) 72%, rgba(0,0,0,0.62) 100%)",
          }}
          aria-hidden
        />

        <div className="pointer-events-none absolute inset-0 z-[6]" aria-hidden>
          <div className="hlm-deco-bg-word absolute left-[4%] top-[44%] hidden -translate-y-1/2 select-none text-[clamp(32px,8vw,64px)] font-extrabold tracking-[0.18em] md:block">
            TRUST
          </div>
          <div className="hlm-deco-bg-word absolute right-[4%] top-[44%] hidden -translate-y-1/2 select-none text-[clamp(28px,7vw,58px)] font-extrabold tracking-[0.2em] md:block">
            SAFE
          </div>
          <div className="hlm-deco-bg-word absolute left-1/2 top-[56%] hidden -translate-x-1/2 -translate-y-1/2 select-none text-[clamp(26px,6vw,54px)] font-extrabold tracking-[0.22em] md:block">
            NETWORK
          </div>
        </div>

        <div
          data-enter
          className="glass-card hlm-float absolute bottom-[14%] left-[4%] z-20 hidden px-4 py-3 text-[12px] text-hopon-text-secondary shadow-lg md:block xl:left-[7%]"
          style={{ animationDuration: "3.6s", animationDelay: "-0.2s" }}
        >
          1,000+ verified students
        </div>
        <div
          data-enter
          className="glass-card hlm-float absolute right-[4%] top-[24%] z-20 hidden px-4 py-3 text-[12px] font-semibold text-hopon-success shadow-lg md:block xl:right-[6%]"
          style={{ animationDuration: "4.1s", animationDelay: "-1.7s" }}
        >
          Matches in under 10 sec
        </div>

        <div className="pointer-events-auto absolute left-1/2 top-[50%] z-20 flex w-full max-w-[min(92vw,40rem)] -translate-x-1/2 -translate-y-1/2 flex-col items-center px-4 text-center sm:top-[52%]">
          <h1
            ref={headlineRef}
            className="text-center font-extrabold leading-[0.95] text-hopon-text-primary"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(40px,6vw,88px)",
              letterSpacing: "-2px",
              textShadow: "0 2px 48px rgba(0,0,0,0.45)",
              opacity: 0,
            }}
          >
            Ready for your next ride?
          </h1>
          <p
            ref={subRef}
            className="mt-5 max-w-[min(92vw,36rem)] text-center text-[14px] leading-[1.7] text-hopon-text-secondary"
            style={{ opacity: 0 }}
          >
            Sign in with your campus email and hop on — every rider is someone from VNR VJIET.
          </p>

          <div className="relative mt-9">
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 h-[160px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
              style={{
                background: "radial-gradient(ellipse, var(--color-primary-glow) 0%, transparent 62%)",
              }}
              aria-hidden
            />
            <Link
              data-enter
              to="/login"
              className="btn-orange hoverable hlm-publish-pulse relative inline-flex min-h-[56px] min-w-[min(100%,280px)] items-center justify-center rounded-full px-12 text-[15px] font-semibold shadow-hopon-cta sm:min-h-[62px] sm:px-[74px] sm:text-[16px]"
            >
              Open HopOn →
            </Link>
          </div>
          <p
            ref={trustRef}
            data-enter
            className="mt-4 text-center text-[11px] text-hopon-text-muted"
            style={{ opacity: 0 }}
          >
            Free to browse · @vnrvjiet.in required to ride
          </p>
        </div>
      </div>
    </HoponSlideShell>
  );
}
