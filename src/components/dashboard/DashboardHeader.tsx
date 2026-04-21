import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

type QuickStat = {
  label: string;
  value: string;
  icon?: LucideIcon;
};

function getGreeting(now = new Date()) {
  const h = now.getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export function DashboardHeader({
  avatarLetter,
  displayNameShort,
  subtitle,
  offerHref = "/offer",
  ctaLabel = "Offer a Ride",
  quickStats,
}: {
  avatarLetter: string;
  displayNameShort: string;
  subtitle?: string;
  offerHref?: string;
  ctaLabel?: string;
  quickStats: QuickStat[];
}) {
  const greeting = getGreeting();

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="relative overflow-hidden rounded-2xl bg-[#0f0f14] px-4 py-4 shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_20px_80px_rgba(0,0,0,0.55)]"
    >
      {/* Animated gradient sheen */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(249,115,22,0.28),transparent_55%),radial-gradient(circle_at_80%_30%,rgba(255,122,47,0.16),transparent_45%)]"
        initial={{ opacity: 0.35, scale: 1.02 }}
        animate={{ opacity: [0.22, 0.42, 0.22], scale: [1.01, 1.04, 1.01] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="relative flex h-11 w-11 items-center justify-center rounded-full bg-white/5 ring-1 ring-white/10">
            <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(249,115,22,0.26),transparent_60%)]" />
            <span className="relative text-sm font-bold text-white">{avatarLetter}</span>
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold tracking-wide text-[rgba(255,255,255,0.7)]">{greeting},</p>
            <p className="text-[18px] font-extrabold text-white">
              {displayNameShort || "…"} <span className="text-brand-400">👋</span>
            </p>
            {subtitle ? <p className="mt-1 text-xs text-[rgba(255,255,255,0.6)]">{subtitle}</p> : null}
          </div>
        </div>

        <div className="flex flex-col items-start gap-3 md:items-end">
          <div className="flex flex-wrap gap-2">
            {quickStats.map((s) => (
              <motion.div
                key={s.label}
                whileHover={{ y: -1 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-semibold text-white/80 backdrop-blur"
              >
                <span className="text-brand-400">{s.value}</span>{" "}
                <span className="text-[rgba(255,255,255,0.65)]">{s.label}</span>
              </motion.div>
            ))}
          </div>

          <Button
            asChild
            size="sm"
            variant="secondary"
            className="h-[38px] rounded-xl border-0 bg-white px-4 py-2 text-xs font-bold text-brand-600 shadow-[0_0_40px_rgba(255,122,47,0.25)] hover:shadow-[0_0_55px_rgba(255,122,47,0.35)]"
          >
            <Link to={offerHref}>
              <span className="inline-flex items-center gap-2">
                <span className="text-base leading-none">+</span> {ctaLabel}
              </span>
            </Link>
          </Button>
        </div>
      </div>
    </motion.section>
  );
}

