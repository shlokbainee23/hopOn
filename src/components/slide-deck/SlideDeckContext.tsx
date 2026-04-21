import { createContext, useContext } from "react";

const noop = () => {};

export type SlideDeckValue = {
  /** Settled slide (after transition) — use for step animations */
  current: number;
  /** Immediate track index — use for progress UI */
  visualIndex: number;
  total: number;
  goTo: (index: number) => void;
  goNext: () => void;
  goPrev: () => void;
  canGoNext: boolean;
  canGoPrev: boolean;
};

export const SlideDeckContext = createContext<SlideDeckValue>({
  current: 0,
  visualIndex: 0,
  total: 1,
  goTo: noop,
  goNext: noop,
  goPrev: noop,
  canGoNext: false,
  canGoPrev: false,
});

export function useSlideDeck() {
  return useContext(SlideDeckContext);
}
