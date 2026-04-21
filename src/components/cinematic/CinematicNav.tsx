import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/utils/cn";

export function CinematicNav() {
  const { isAuthenticated } = useAuth();
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 flex items-center justify-between px-6 py-5 transition-all duration-500 ease-out md:px-10",
        solid
          ? "border-b border-white/10 bg-zinc-950/75 shadow-[0_8px_32px_rgba(0,0,0,0.35)] backdrop-blur-xl"
          : "bg-transparent",
      )}
    >
      <Link
        to="/"
        className="font-sans text-lg font-semibold tracking-tight text-white transition-opacity hover:opacity-90 md:text-xl"
      >
        HopOn
      </Link>

      <nav className="flex items-center gap-3 md:gap-4">
        {isAuthenticated ? (
          <Link
            to="/find"
            className="rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition-all duration-300 hover:bg-brand-600 hover:shadow-orange-500/40 active:scale-[0.98]"
          >
            Open app
          </Link>
        ) : (
          <>
            <Link
              to="/login"
              className="rounded-full px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/5 hover:text-white"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition-all duration-300 hover:bg-brand-600 hover:shadow-orange-500/40 active:scale-[0.98]"
            >
              Join
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
