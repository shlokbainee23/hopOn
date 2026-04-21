import { cn } from "@/utils/cn";

type Props = {
  total: number;
  current: number;
  onSelect: (index: number) => void;
  className?: string;
};

/**
 * Segmented progress bar — click jumps to slide (keyboard alternative to dots).
 */
export function LandingSlideProgress({ total, current, onSelect, className }: Props) {
  return (
    <div
      role="tablist"
      aria-label="Slides"
      className={cn("flex w-full max-w-md gap-1.5 sm:max-w-lg", className)}
    >
      {Array.from({ length: total }, (_, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={active}
            aria-label={`Go to slide ${i + 1} of ${total}`}
            onClick={() => onSelect(i)}
            className={cn(
              "h-1 min-w-[20px] flex-1 rounded-full transition-all duration-500 ease-out",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]",
              done || active ? "bg-hopon-primary" : "bg-white/18",
              active && "ring-1 ring-white/25",
            )}
          />
        );
      })}
    </div>
  );
}
