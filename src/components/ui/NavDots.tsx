type Props = {
  total: number;
  current: number;
  onSelect: (index: number) => void;
};

export function NavDots({ total, current, onSelect }: Props) {
  return (
    <div className="hopon-nav-dots" role="tablist" aria-label="Slides">
      {Array.from({ length: total }, (_, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          aria-selected={i === current}
          className={`hopon-nav-dot${i === current ? " hopon-nav-dot--active" : ""}`}
          onClick={() => onSelect(i)}
          data-cursor-hover
        />
      ))}
    </div>
  );
}
