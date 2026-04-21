import { cn } from "@/utils/cn";

const SEGMENT =
  "● shlokbainee23 → VNR VJIET · 3 seats · ₹30 · leaving in 8 min     ●  priya_s → VNR · 2 seats · ₹30 · 12 min     ●  rohitk → Miyapur · 4 seats · ₹25 · now     ●  campus_pool → KPHB → VNR · 1 seat · ₹40";

type TickerProps = { subtle?: boolean };

export function LandingTicker({ subtle }: TickerProps) {
  const doubled = `${SEGMENT}     ${SEGMENT}`;
  return (
    <div
      className={cn(
        "absolute bottom-0 left-0 right-0 z-20 flex h-[38px] items-center overflow-hidden",
        subtle
          ? "border-t border-hopon-border bg-hopon-surface/85"
          : "border-t border-hopon-border bg-hopon-surface/95",
      )}
      aria-hidden
    >
      <div
        className={cn(
          "flex whitespace-nowrap text-[12px]",
          subtle ? "text-hopon-text-muted" : "text-hopon-text-secondary",
        )}
        style={{
          fontFamily: "var(--font-body)",
          animation: "hlm-ticker 24s linear infinite",
          paddingLeft: 24,
          paddingRight: 24,
        }}
      >
        <span className="pr-16">{doubled}</span>
        <span className="pr-16">{doubled}</span>
      </div>
    </div>
  );
}
