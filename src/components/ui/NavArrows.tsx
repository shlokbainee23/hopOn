type Props = {
  onPrev: () => void;
  onNext: () => void;
  canPrev: boolean;
  canNext: boolean;
};

export function NavArrows({ onPrev, onNext, canPrev, canNext }: Props) {
  return (
    <>
      {canPrev ? (
        <button
          type="button"
          className="hopon-nav-arrow hopon-nav-arrow--left"
          aria-label="Previous slide"
          onClick={onPrev}
          data-cursor-hover
        >
          ←
        </button>
      ) : null}
      {canNext ? (
        <button
          type="button"
          className="hopon-nav-arrow hopon-nav-arrow--right"
          aria-label="Next slide"
          onClick={onNext}
          data-cursor-hover
        >
          →
        </button>
      ) : null}
    </>
  );
}
