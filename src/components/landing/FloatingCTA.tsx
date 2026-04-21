import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export function FloatingCTA() {
  const { isAuthenticated } = useAuth();
  const to = isAuthenticated ? "/find" : "/login";

  return (
    <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 md:hidden">
      <Link
        to={to}
        className="lp-orange-glow-shadow flex items-center gap-2 rounded-full border border-white/10 bg-[#ff6b1a] px-6 py-3.5 font-dm text-sm font-bold text-white shadow-[0_0_28px_rgba(255,107,26,0.4)] transition-transform active:scale-[0.98]"
      >
        Open App
        <ArrowUpRight className="h-4 w-4" strokeWidth={2.5} />
      </Link>
    </div>
  );
}
