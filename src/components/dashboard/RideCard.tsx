import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import type { Ride } from "@/types";
import { Trash2 } from "lucide-react";
import type { ReactNode } from "react";

function formatRideTime(departureTime: string) {
  const d = new Date(departureTime);
  if (Number.isNaN(d.getTime())) return departureTime;
  return d.toLocaleString(undefined, { weekday: "short", hour: "2-digit", minute: "2-digit" });
}

function statusBadge(status: Ride["status"]) {
  if (status === "active") return { label: "ACTIVE", className: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" };
  if (status === "full") return { label: "FULL", className: "border-yellow-500/40 bg-yellow-500/10 text-yellow-300" };
  if (status === "completed") return { label: "DONE", className: "border-violet-500/35 bg-violet-500/10 text-violet-300" };
  return { label: "CANCELLED", className: "border-red-500/35 bg-red-500/10 text-red-300" };
}

export function RideCard({
  ride,
  showCancel = false,
  onCancel,
  rightMeta,
  index = 0,
}: {
  ride: Ride;
  showCancel?: boolean;
  onCancel?: () => void;
  rightMeta?: ReactNode;
  index?: number;
}) {
  const b = statusBadge(ride.status);

  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate font-bold text-white">{ride.from}</span>
            <span className="text-[rgba(255,255,255,0.45)]">→</span>
            <span className="truncate font-bold text-white">{ride.to}</span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] font-semibold text-[rgba(255,255,255,0.75)]">
              {formatRideTime(ride.departureTime)}
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] font-semibold text-[rgba(255,255,255,0.75)]">
              {ride.seatsLeft} seats left
            </span>
            {rightMeta ? rightMeta : null}
          </div>
        </div>

        <div className="shrink-0">
          <div className={`rounded-full border px-3 py-1 text-[11px] font-extrabold tracking-wide ${b.className}`}>
            {b.label}
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
          <div className="text-[11px] font-semibold text-[rgba(255,255,255,0.6)]">Price</div>
          <div className="mt-1 text-[15px] font-extrabold text-white">₹{ride.price}</div>
          <div aria-hidden className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-brand-500/10 blur-2xl" />
        </div>
        <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-[radial-gradient(circle_at_20%_20%,rgba(249,115,22,0.18),transparent_55%),linear-gradient(135deg,rgba(255,255,255,0.06),rgba(255,255,255,0.015))] p-3">
          <div className="text-[11px] font-semibold text-[rgba(255,255,255,0.6)]">Route Preview</div>
          <div aria-hidden className="mt-2 h-10 w-full">
            <div className="h-1 w-10 rounded bg-brand-400/60" />
            <div className="mt-2 flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-brand-400/70" />
              <div className="h-px flex-1 bg-white/10" />
              <div className="h-2 w-2 rounded-full bg-brand-400/70" />
            </div>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.25, ease: "easeOut", delay: Math.min(0.35, index * 0.05) }}
      whileHover={{ y: -4 }}
      className="relative overflow-hidden rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/[0.08] backdrop-blur"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,rgba(249,115,22,0.25),transparent_45%),radial-gradient(circle_at_85%_35%,rgba(255,122,47,0.14),transparent_55%)] opacity-70" />

      <div className="relative">
        {showCancel && ride.status === "active" ? (
          <div className="mb-3 flex items-center justify-between gap-3">
            <Badge className="bg-white/[0.04] text-[rgba(255,255,255,0.75)]" variant="muted">
              {ride.status.toUpperCase()}
            </Badge>
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[rgba(255,255,255,0.65)] transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-200"
              aria-label="Cancel ride"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        {showCancel ? content : <Link to={`/ride/${ride.id}`}>{content}</Link>}
      </div>
    </motion.article>
  );
}

