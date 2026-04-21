import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

type Props = {
  label: string;
  value: number | string;
  icon: LucideIcon;
  accentClassName?: string;
  bgClassName?: string;
  trend?: {
    direction: "up" | "down";
    percent: number;
  };
};

function useAnimatedValue(target: number) {
  const [display, setDisplay] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);
  const fromRef = useRef<number>(display);

  useEffect(() => {
    const from = fromRef.current;
    const to = target;
    const durationMs = 650;
    const start = performance.now();
    startRef.current = start;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const v = from + (to - from) * eased;
      setDisplay(v);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
      else fromRef.current = to;
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  return display;
}

export function StatCard({ label, value, icon: Icon, accentClassName, bgClassName, trend }: Props) {
  const isNumeric = typeof value === "number";
  const animated = useAnimatedValue(isNumeric ? (value as number) : 0);
  const prettyValue = useMemo(() => {
    if (typeof value === "number") return Math.round(animated);
    return value;
  }, [animated, value]);

  const TrendIcon = trend?.direction === "up" ? "↑" : "↓";
  const trendText = trend ? `${TrendIcon} ${trend.percent}%` : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={`relative overflow-hidden rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/[0.08] backdrop-blur ${
        bgClassName ?? ""
      }`}
    >
      <div
        aria-hidden
        className={`absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(249,115,22,0.18),transparent_42%),radial-gradient(circle_at_85%_25%,rgba(255,122,47,0.10),transparent_55%)] opacity-60`}
      />

      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.14em] text-[rgba(255,255,255,0.55)]">{label}</p>
          <p className="mt-2 text-[22px] font-extrabold text-white">{prettyValue}</p>
          {trendText ? (
            <div
              className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                trend?.direction === "up" ? "text-emerald-400/95 bg-emerald-500/10" : "text-red-400/95 bg-red-500/10"
              }`}
            >
              {trendText}
            </div>
          ) : null}
        </div>

        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] ring-1 ring-white/[0.10]">
          <Icon className={`h-5 w-5 ${accentClassName ?? "text-brand-400"}`} />
          <div
            aria-hidden
            className={`absolute inset-0 rounded-xl bg-[radial-gradient(circle_at_30%_30%,rgba(249,115,22,0.34),transparent_60%)] opacity-50`}
          />
        </div>
      </div>
    </motion.div>
  );
}

