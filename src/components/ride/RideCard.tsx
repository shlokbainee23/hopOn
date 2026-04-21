import { BadgeCheck, Bike, Car, Clock, MapPin, Sparkles, TrendingDown, Users, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { useMiniProfile } from "@/context/MiniProfileContext";
import type { Ride } from "@/types";
import { formatNameShort } from "@/utils/nameFormat";
import { cn } from "@/utils/cn";

export type RideCardBadge = "best-match" | "cheapest" | "fastest";

function formatWhen(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

const BADGE_STYLES: Record<
  RideCardBadge,
  { label: string; className: string; Icon: typeof Sparkles }
> = {
  cheapest: {
    label: "Cheapest",
    className: "border border-emerald-500/30 bg-[rgba(16,185,129,0.15)] text-[#10b981]",
    Icon: TrendingDown,
  },
  fastest: {
    label: "Fastest",
    className: "border border-sky-500/30 bg-[rgba(59,130,246,0.15)] text-[#60a5fa]",
    Icon: Zap,
  },
  "best-match": {
    label: "Best match",
    className: "border border-orange-500/30 bg-[rgba(249,115,22,0.15)] text-[#f97316]",
    Icon: Sparkles,
  },
};

export function RideCard({
  ride,
  className,
  highlight,
  badge,
  completed = false,
}: {
  ride: Ride;
  className?: string;
  highlight?: boolean;
  badge?: RideCardBadge | null;
  completed?: boolean;
}) {
  const isBike = ride.vehicleType === "bike";
  const vLabel = isBike ? "Bike" : "Car";
  const vehicleLine = [ride.vehicleName, ride.vehicleModel].filter(Boolean).join(" · ") || ride.vehicle;
  const VIcon = isBike ? Bike : Car;

  const showBadge = badge ? BADGE_STYLES[badge] : null;
  const { openMiniProfile } = useMiniProfile();

  const cardInner = (
    <>
      {completed ? (
        <span className="absolute left-3 top-3 z-10 inline-flex items-center rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[11px] font-semibold text-white/80">
          Completed
        </span>
      ) : (
        <>
          {showBadge && (() => {
            const TagIcon = showBadge.Icon;
            return (
              <span
                className={cn(
                  "absolute left-3 top-3 z-10 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                  showBadge.className,
                )}
              >
                <TagIcon className="h-3 w-3" />
                {showBadge.label}
              </span>
            );
          })()}
          {highlight && !showBadge && (
            <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1 rounded-full border border-orange-500/30 bg-[rgba(249,115,22,0.15)] px-2.5 py-0.5 text-[11px] font-bold text-[#f97316]">
              <Sparkles className="h-3 w-3" />
              Popular
            </span>
          )}
        </>
      )}

      <div className={cn("relative", completed || showBadge || highlight ? "mt-[30px]" : "mt-0")}>
        <p className="text-[15px] font-bold leading-snug text-white">
          <span>{ride.from}</span>
          <span className="mx-1 text-white/90">→</span>
          <span>{ride.to}</span>
        </p>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-white/90">
            <VIcon className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[13px] text-white/60">{vLabel}</p>
            <p className="truncate text-[12px] text-white/45">{vehicleLine}</p>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[20px] font-extrabold leading-none text-white">₹{ride.price}</p>
          <span className="mt-0.5 block text-[10px] font-semibold uppercase leading-none tracking-wide text-[rgba(255,255,255,0.35)]">
            per seat
          </span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-3.5 gap-y-1 text-[12px] text-[rgba(255,255,255,0.45)]">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 shrink-0 opacity-70" />
          {formatWhen(ride.departureTime)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5 shrink-0 opacity-70" />
          {completed ? (
            <span className="text-[rgba(255,255,255,0.35)]">Ended</span>
          ) : (
            <>
              <span className="font-semibold text-[#f97316]">{ride.seatsLeft}</span>
              <span>left</span>
            </>
          )}
        </span>
      </div>

      <div className="mt-1.5 flex items-center justify-between gap-2 text-[12px]">
        <span className="inline-flex min-w-0 items-center gap-1.5 text-[rgba(255,255,255,0.45)]">
          <MapPin className="h-3.5 w-3.5 shrink-0 opacity-70" />
          {completed ? (
            <span className="truncate">{formatNameShort(ride.driverName)}</span>
          ) : (
            <button
              type="button"
              className="truncate text-left font-medium text-white/70 underline-offset-2 transition hover:text-[#f97316] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                openMiniProfile({
                  userId: ride.driverId,
                  fallbackName: ride.driverName,
                  routeFrom: ride.from,
                  routeTo: ride.to,
                });
              }}
            >
              {formatNameShort(ride.driverName)}
            </button>
          )}
        </span>
        <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[rgba(16,185,129,0.12)] px-2 py-0.5 text-[11px] font-semibold text-[#10b981]">
          <BadgeCheck className="h-3 w-3" />
          Verified student
        </span>
      </div>
    </>
  );

  const baseCard =
    "ride-card relative flex h-full min-w-0 flex-col justify-between rounded-xl border border-white/10 bg-[#0f0f0f] p-4 transition-all duration-200 hover:border-white/20 hover:shadow-lg hover:shadow-orange-500/5";

  if (completed) {
    return (
      <Link
        to={`/ride/${ride.id}`}
        className={cn(baseCard, "cursor-default opacity-[0.92] hover:border-white/10 hover:shadow-none", className)}
      >
        {cardInner}
      </Link>
    );
  }

  return (
    <Link to={`/ride/${ride.id}`} className={cn(baseCard, "cursor-pointer", className)}>
      {cardInner}
    </Link>
  );
}
