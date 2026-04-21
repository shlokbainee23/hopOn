type Props = { index: number; total?: number };

export function SlideCounter({ index, total = 8 }: Props) {
  return (
    <div
      className="pointer-events-none absolute right-4 top-6 z-10 text-[11px] tracking-[3px] text-white/80 sm:right-[52px]"
      style={{ fontFamily: "var(--font-body)" }}
    >
      {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
    </div>
  );
}
