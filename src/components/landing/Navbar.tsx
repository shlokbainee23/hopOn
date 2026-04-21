import { Link } from "react-router-dom";
import { Hexagon } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/utils/cn";
import { slideIndexForId, useLandingSlider } from "./LandingSliderContext";

const nav = [
  { label: "Find Rides", id: "hero" },
  { label: "Offer Ride", id: "offer" },
  { label: "How it Works", id: "problem" },
] as const;

export function Navbar() {
  const { isAuthenticated } = useAuth();
  const { slideIndex, goToSlide } = useLandingSlider();
  const compact = slideIndex > 0;

  const appHref = isAuthenticated ? "/find" : "/login";

  return (
    <header
      className={cn(
        "absolute inset-x-0 top-2 z-50 px-4 transition-all duration-500 md:px-8",
        compact ? "top-1" : "top-2",
      )}
    >
      <div
        className={cn(
          "lp-glass mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 transition-all duration-500 md:px-6",
          compact && "py-2.5 shadow-[0_8px_40px_rgba(0,0,0,0.45)]",
        )}
        style={{ borderRadius: 16 }}
      >
        <Link
          to="/"
          onClick={() => goToSlide(0)}
          className="group flex items-center gap-2 font-syne text-lg font-bold tracking-tight text-[#f2f2f0] md:text-xl"
          data-cursor-hover
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ff6b1a]/20 text-[#ff6b1a] shadow-[0_0_20px_rgba(255,107,26,0.25)] transition group-hover:scale-105">
            <Hexagon className="h-5 w-5" strokeWidth={2} fill="none" />
          </span>
          HopOn
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {nav.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => goToSlide(slideIndexForId(item.id))}
              className="rounded-xl px-3 py-2 font-dm text-sm font-medium text-[#f2f2f0]/70 transition hover:bg-white/[0.06] hover:text-[#f2f2f0]"
              data-cursor-hover
            >
              {item.label}
            </button>
          ))}
        </nav>

        <Link
          to={appHref}
          className="lp-orange-glow-shadow shrink-0 rounded-full bg-[#ff6b1a] px-4 py-2.5 font-dm text-sm font-bold text-white shadow-[0_0_24px_rgba(255,107,26,0.35)] transition hover:bg-[#ff7d35] md:px-5"
          data-cursor-hover
        >
          Open App →
        </Link>
      </div>
    </header>
  );
}
