import { cn } from "@/utils/cn";

type Props = {
  total: number;
  current: number;
  onSelect: (index: number) => void;
};

export function NavDots({ total, current, onSelect }: Props) {
  return (
    <div className="hlm-nav-dots" role="tablist" aria-label="Slides">
      {Array.from({ length: total }, (_, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          aria-selected={i === current}
          className={cn("hlm-nav-dot hoverable", i === current && "hlm-nav-dot--active")}
          onClick={() => onSelect(i)}
        />
      ))}
    </div>
  );
}
