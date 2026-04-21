type Props = { index: number; total?: number };

export function SlideCounter({ index, total = 8 }: Props) {
  return (
    <div className="slide-counter">
      {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
    </div>
  );
}
