import { cn } from "@/utils/cn";

type Props = {
  onPrev: () => void;
  onNext: () => void;
  canPrev: boolean;
  canNext: boolean;
};

export function NavArrows({ onPrev, onNext, canPrev, canNext }: Props) {
  return (
    <>
      <button
        type="button"
        aria-label="Previous slide"
        onClick={onPrev}
        className={cn(
          "hlm-nav-arrow hlm-nav-arrow--left glass-card hoverable",
          !canPrev && "hlm-nav-arrow--hidden",
        )}
      >
        ←
      </button>
      <button
        type="button"
        aria-label="Next slide"
        onClick={onNext}
        className={cn(
          "hlm-nav-arrow hlm-nav-arrow--right glass-card hoverable",
          !canNext && "hlm-nav-arrow--hidden",
        )}
      >
        →
      </button>
    </>
  );
}
