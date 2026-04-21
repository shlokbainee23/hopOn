import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { prefersReducedMotion } from "@/utils/animations";

export const LANDING_SLIDE_COUNT = 8;

export const LANDING_SLIDE_IDS = [
  "hero",
  "problem",
  "match",
  "ride",
  "payment",
  "social",
  "offer",
  "ending",
] as const;

export type LandingSlideId = (typeof LANDING_SLIDE_IDS)[number];

export function slideIndexForId(id: string): number {
  const i = LANDING_SLIDE_IDS.indexOf(id as LandingSlideId);
  return i >= 0 ? i : 0;
}

const SLIDE_MS = 900;
const SLIDE_EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

type LandingSliderContextValue = {
  slideIndex: number;
  exitingIndex: number | null;
  exitForward: boolean;
  transitionMs: number;
  transitionTiming: string;
  goToSlide: (index: number) => void;
  goToSlideById: (id: string) => void;
  goNext: () => void;
  goPrev: () => void;
  canGoNext: boolean;
  canGoPrev: boolean;
};

const LandingSliderContext = createContext<LandingSliderContextValue | null>(null);

export function LandingSliderProvider({ children }: { children: ReactNode }) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [exitingIndex, setExitingIndex] = useState<number | null>(null);
  const [exitForward, setExitForward] = useState(true);
  const pendingExit = useRef<{ from: number; forward: boolean } | null>(null);
  const clearT = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const reduced = prefersReducedMotion();
  const transitionMs = reduced ? 0 : SLIDE_MS;

  const goToSlide = useCallback((raw: number) => {
    const next = Math.max(0, Math.min(LANDING_SLIDE_COUNT - 1, raw));
    setSlideIndex((prev) => {
      if (next === prev) return prev;
      pendingExit.current = { from: prev, forward: next > prev };
      return next;
    });
  }, []);

  useLayoutEffect(() => {
    if (!pendingExit.current) return;
    const { from, forward } = pendingExit.current;
    pendingExit.current = null;
    setExitForward(forward);
    setExitingIndex(from);
    if (clearT.current) clearTimeout(clearT.current);
    clearT.current = setTimeout(() => {
      setExitingIndex(null);
      clearT.current = undefined;
    }, transitionMs);
    return () => {
      if (clearT.current) clearTimeout(clearT.current);
    };
  }, [slideIndex, transitionMs]);

  const goToSlideById = useCallback(
    (id: string) => {
      goToSlide(slideIndexForId(id));
    },
    [goToSlide],
  );

  const goNext = useCallback(() => {
    setSlideIndex((prev) => {
      const n = Math.min(LANDING_SLIDE_COUNT - 1, prev + 1);
      if (n === prev) return prev;
      pendingExit.current = { from: prev, forward: true };
      return n;
    });
  }, []);

  const goPrev = useCallback(() => {
    setSlideIndex((prev) => {
      const n = Math.max(0, prev - 1);
      if (n === prev) return prev;
      pendingExit.current = { from: prev, forward: false };
      return n;
    });
  }, []);

  const value = useMemo(
    () => ({
      slideIndex,
      exitingIndex,
      exitForward,
      transitionMs,
      transitionTiming: SLIDE_EASE,
      goToSlide,
      goToSlideById,
      goNext,
      goPrev,
      canGoNext: slideIndex < LANDING_SLIDE_COUNT - 1,
      canGoPrev: slideIndex > 0,
    }),
    [slideIndex, exitingIndex, exitForward, transitionMs, goToSlide, goToSlideById, goNext, goPrev],
  );

  return <LandingSliderContext.Provider value={value}>{children}</LandingSliderContext.Provider>;
}

export function useLandingSlider() {
  const ctx = useContext(LandingSliderContext);
  if (!ctx) throw new Error("useLandingSlider must be used within LandingSliderProvider");
  return ctx;
}

export function useLandingSliderOptional() {
  return useContext(LandingSliderContext);
}
