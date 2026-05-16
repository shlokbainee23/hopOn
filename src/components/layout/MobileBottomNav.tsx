import { LayoutDashboard, MessageSquare, PlusSquare, Search, User, type LucideIcon } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/utils/cn";

type NavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
  match?: (pathname: string) => boolean;
};

const items: NavItem[] = [
  { to: "/dashboard", label: "Home", icon: LayoutDashboard },
  { to: "/find", label: "Find", icon: Search, match: (p) => p === "/find" || p.startsWith("/ride/") },
  { to: "/offer", label: "Offer", icon: PlusSquare },
  { to: "/messages", label: "Chat", icon: MessageSquare, match: (p) => p === "/messages" || p.startsWith("/messages/") },
  { to: "/profile", label: "Profile", icon: User },
];

export function MobileBottomNav() {
  const loc = useLocation();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-[rgba(10,10,14,0.92)] backdrop-blur-xl lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      aria-label="Main navigation"
    >
      <div className="mx-auto flex max-w-lg items-stretch justify-around px-1 pt-1">
        {items.map(({ to, label, icon: Icon, match }) => {
          const active = match ? match(loc.pathname) : loc.pathname === to || loc.pathname.startsWith(`${to}/`);
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-lg px-1 py-2 text-[10px] font-medium transition-colors",
                active ? "text-[#f97316]" : "text-white/50 hover:text-white/80",
              )}
            >
              <Icon className={cn("h-5 w-5 shrink-0", active && "drop-shadow-[0_0_8px_rgba(249,115,22,0.45)]")} strokeWidth={active ? 2.25 : 2} />
              <span className="truncate">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
