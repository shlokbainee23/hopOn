import { useLandingSlider } from "./LandingSliderContext";
import { LANDING_SLIDE_COUNT } from "./LandingSliderContext";

export function SlideProgress() {
  const { slideIndex } = useLandingSlider();
  const pct = ((slideIndex + 1) / LANDING_SLIDE_COUNT) * 100;

  return (
    <div
      className="pointer-events-none absolute left-0 right-0 top-0 z-[60] h-0.5 bg-transparent"
      aria-hidden
    >
      <div
        className="h-full origin-left rounded-full bg-[#ff6b1a] shadow-[0_0_12px_rgba(255,107,26,0.5)] transition-[width] duration-300 ease-out"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
