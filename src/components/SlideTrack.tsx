import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { SlideDeckContext, type SlideDeckValue } from "@/components/slide-deck/SlideDeckContext";
import { LandingMasterCursor } from "@/components/navigation/LandingMasterCursor";
import { NavArrows } from "@/components/navigation/NavArrows";
import { NavDots } from "@/components/navigation/NavDots";
import { LandingTopBar } from "@/components/landing/LandingTopBar";
import { LANDING_SLIDE_LABELS } from "@/constants/landingSlides";
import { triggerSlideEntry } from "@/utils/slideEntry";
import "@/styles/hopon-landing-master.css";

const TRANSITION_MS = 920;

type Props = {
  slides: ReactNode[];
  onSlideChange?: (index: number) => void;
};

export function SlideTrack({ slides, onSlideChange }: Props) {
  const TOTAL = slides.length;
  const [trackIndex, setTrackIndex] = useState(0);
  const [interactionIndex, setInteractionIndex] = useState(0);
  const currentRef = useRef(0);
  const isAnimating = useRef(false);
  const slidePanelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    currentRef.current = trackIndex;
  }, [trackIndex]);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    html.classList.add("hopon-landing-master");
    body.classList.add("hopon-landing-master");
    return () => {
      html.classList.remove("hopon-landing-master");
      body.classList.remove("hopon-landing-master");
    };
  }, []);

  const runSlideChange = useCallback(
    (n: number) => {
      onSlideChange?.(n);
    },
    [onSlideChange],
  );

  const goTo = useCallback(
    (n: number) => {
      const cur = currentRef.current;
      if (n < 0 || n >= TOTAL || n === cur || isAnimating.current) return;
      const dir = n > cur ? 1 : -1;
      const prev = cur;
      isAnimating.current = true;

      const panels = slidePanelRefs.current;
      const outgoing = panels[prev]?.querySelector<HTMLElement>(".hlm-slide") ?? panels[prev];
      if (outgoing) {
        outgoing.style.transition = "transform 0.85s cubic-bezier(0.16,1,0.3,1), opacity 0.85s";
        outgoing.style.transform = `perspective(1400px) rotateY(${dir * -20}deg) scale(0.88) translateZ(-100px)`;
        outgoing.style.opacity = "0.2";
      }

      setTrackIndex(n);

      window.setTimeout(() => {
        panels.forEach((panel) => {
          const el = panel?.querySelector<HTMLElement>(".hlm-slide") ?? panel;
          if (!el) return;
          el.style.transition = "";
          el.style.transform = "";
          el.style.opacity = "";
        });
        isAnimating.current = false;
        setInteractionIndex(n);
        runSlideChange(n);
      }, TRANSITION_MS);
    },
    [TOTAL, runSlideChange],
  );

  const goNext = useCallback(() => goTo(currentRef.current + 1), [goTo]);
  const goPrev = useCallback(() => goTo(currentRef.current - 1), [goTo]);

  const deckValue = useMemo<SlideDeckValue>(
    () => ({
      current: interactionIndex,
      visualIndex: trackIndex,
      total: TOTAL,
      goTo,
      goNext,
      goPrev,
      canGoNext: interactionIndex < TOTAL - 1,
      canGoPrev: interactionIndex > 0,
    }),
    [TOTAL, interactionIndex, trackIndex, goTo, goNext, goPrev],
  );

  useLayoutEffect(() => {
    const panel = slidePanelRefs.current[interactionIndex];
    const root = panel?.querySelector<HTMLElement>(".hlm-slide");
    if (!root) return;
    triggerSlideEntry(root);
  }, [interactionIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const c = currentRef.current;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }
      if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        goTo(c + 1);
      }
      if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        goTo(c - 1);
      }
      if (e.key === "Home") {
        e.preventDefault();
        goTo(0);
      }
      if (e.key === "End") {
        e.preventDefault();
        goTo(TOTAL - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo, TOTAL]);

  useEffect(() => {
    let touchStartX = 0;
    const onStart = (e: TouchEvent) => {
      touchStartX = e.touches[0]?.clientX ?? 0;
    };
    const onEnd = (e: TouchEvent) => {
      const end = e.changedTouches[0]?.clientX;
      if (end == null) return;
      const dx = end - touchStartX;
      if (Math.abs(dx) > 50) goTo(currentRef.current + (dx < 0 ? 1 : -1));
    };
    const el = viewportRef.current;
    el?.addEventListener("touchstart", onStart, { passive: true });
    el?.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      el?.removeEventListener("touchstart", onStart);
      el?.removeEventListener("touchend", onEnd);
    };
  }, [goTo]);

  useEffect(() => {
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const narrowViewport = window.matchMedia("(max-width: 767px)").matches;
    if (coarsePointer || narrowViewport) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const c = currentRef.current;
      if (e.deltaY > 40) goTo(c + 1);
      if (e.deltaY < -40) goTo(c - 1);
    };
    const el = viewportRef.current;
    el?.addEventListener("wheel", onWheel, { passive: false });
    return () => el?.removeEventListener("wheel", onWheel);
  }, [goTo]);

  const liveLabel = LANDING_SLIDE_LABELS[trackIndex] ?? `Slide ${trackIndex + 1}`;

  return (
    <SlideDeckContext.Provider value={deckValue}>
      <div
        ref={viewportRef}
        id="hopon-viewport"
        className="hopon-landing-master"
        role="region"
        aria-roledescription="carousel"
        aria-label="HopOn product tour"
      >
        <LandingMasterCursor />
        <LandingTopBar />

        <span className="sr-only" aria-live="polite" aria-atomic="true">
          {liveLabel}, slide {trackIndex + 1} of {TOTAL}
        </span>

        <div id="hopon-slide-track" style={{ transform: `translateX(-${trackIndex * 100}vw)` }}>
          {slides.map((slide, i) => (
            <div
              key={i}
              className="hopon-slide"
              role="group"
              aria-roledescription="slide"
              aria-label={`${LANDING_SLIDE_LABELS[i] ?? `Slide ${i + 1}`}, ${i + 1} of ${TOTAL}`}
              aria-hidden={i !== interactionIndex}
            >
              <div
                ref={(el) => {
                  slidePanelRefs.current[i] = el;
                }}
                className="hopon-slide-inner"
              >
                <div className="hlm-slide h-full w-full">{slide}</div>
              </div>
            </div>
          ))}
        </div>

        <NavArrows
          onPrev={goPrev}
          onNext={goNext}
          canPrev={trackIndex > 0}
          canNext={trackIndex < TOTAL - 1}
        />
        <NavDots total={TOTAL} current={trackIndex} onSelect={goTo} />
      </div>
    </SlideDeckContext.Provider>
  );
}
