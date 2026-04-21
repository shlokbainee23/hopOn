import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/utils/cn";
import { LANDING_SLIDE_COUNT, useLandingSlider } from "./LandingSliderContext";

export function LandingControls() {
  const { slideIndex, goNext, goPrev, goToSlide, canGoNext, canGoPrev } = useLandingSlider();

  return (
    <>
      <button
        type="button"
        onClick={goPrev}
        disabled={!canGoPrev}
        className={cn(
          "lp-glass absolute left-3 top-1/2 z-40 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 text-[#f2f2f0] transition md:left-5 md:h-12 md:w-12",
          !canGoPrev && "pointer-events-none opacity-25",
        )}
        aria-label="Previous slide"
        data-cursor-hover
      >
        <ChevronLeft className="h-6 w-6" strokeWidth={2} />
      </button>
      <button
        type="button"
        onClick={goNext}
        disabled={!canGoNext}
        className={cn(
          "lp-glass absolute right-3 top-1/2 z-40 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 text-[#f2f2f0] transition md:right-5 md:h-12 md:w-12",
          !canGoNext && "pointer-events-none opacity-25",
        )}
        aria-label="Next slide"
        data-cursor-hover
      >
        <ChevronRight className="h-6 w-6" strokeWidth={2} />
      </button>

      <nav
        className="absolute bottom-6 left-1/2 z-40 flex -translate-x-1/2 gap-2 md:bottom-8"
        aria-label="Slides"
      >
        {Array.from({ length: LANDING_SLIDE_COUNT }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => goToSlide(i)}
            className={cn(
              "h-2 rounded-full transition-all duration-300",
              i === slideIndex
                ? "w-8 bg-[#ff6b1a] shadow-[0_0_12px_rgba(255,107,26,0.45)]"
                : "w-2 bg-white/25 hover:bg-white/40",
            )}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === slideIndex}
            data-cursor-hover
          />
        ))}
      </nav>
    </>
  );
}
