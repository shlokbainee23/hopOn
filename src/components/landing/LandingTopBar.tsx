import { Link } from "react-router-dom";
import { Hexagon } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { LANDING_SLIDE_LABELS } from "@/constants/landingSlides";
import { useSlideDeck } from "@/components/slide-deck/SlideDeckContext";
import { LandingSlideProgress } from "@/components/landing/LandingSlideProgress";

export function LandingTopBar() {
  const { isAuthenticated } = useAuth();
  const { visualIndex, total, goTo } = useSlideDeck();
  const label = LANDING_SLIDE_LABELS[visualIndex] ?? "HopOn";
  const appHref = isAuthenticated ? "/find" : "/login";

  return (
    <header
      className="pointer-events-none absolute inset-x-0 top-0 z-[250] flex flex-col items-center gap-2 px-3 pt-3 sm:gap-3 sm:px-6 sm:pt-4"
      style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top, 0px))" }}
    >
      <div className="pointer-events-auto flex w-full max-w-6xl items-center justify-between gap-2 sm:gap-4">
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-2 rounded-xl font-syne text-base font-bold tracking-tight text-white outline-none transition hover:text-white/80 focus-visible:ring-2 focus-visible:ring-[#FF6A1A]/50 md:text-lg"
          onClick={() => goTo(0)}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-hopon-elevated text-hopon-primary ring-1 ring-hopon-border-accent transition group-hover:ring-hopon-border">
            <Hexagon className="h-5 w-5" strokeWidth={2} fill="none" />
          </span>
          HopOn
        </Link>

        <p
          className="hidden min-w-0 flex-1 text-center font-dm text-[11px] font-medium uppercase tracking-[0.2em] text-white/80 sm:block sm:text-xs"
          aria-live="polite"
        >
          {label}
        </p>

        <Link
          to={appHref}
          className="hlm-top-cta shrink-0 rounded-full px-4 py-2 font-dm text-xs font-bold md:px-5 md:text-sm"
        >
          Open app →
        </Link>
      </div>

      <div className="pointer-events-auto w-full max-w-xl px-2">
        <LandingSlideProgress total={total} current={visualIndex} onSelect={goTo} />
      </div>
    </header>
  );
}
