import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/utils/cn";

export function SidebarItem({
  to,
  label,
  icon: Icon,
  active,
  collapsed,
  unreadCount,
  onNavigate,
}: {
  to: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  collapsed: boolean;
  unreadCount?: number;
  onNavigate?: () => void;
}) {
  return (
    <Link
      to={to}
      onClick={onNavigate}
      className={cn(
        "group relative flex w-full items-center rounded-[10px] text-sm font-medium transition-[background-color,color,filter] duration-200 ease-out",
        collapsed
          ? "justify-center px-0 py-2.5"
          : "gap-3 px-3 py-2.5",
        active
          ? "text-white bg-[rgba(255,120,40,0.08)]"
          : "text-white/55 hover:text-white/85 hover:bg-[rgba(255,120,40,0.05)]",
      )}
    >
      {!collapsed ? (
        <span
          aria-hidden
          className={cn(
            "h-1 w-1 shrink-0 rounded-full transition-[opacity,transform,box-shadow] duration-200 ease-out",
            active
              ? "bg-[#f97316] opacity-100 shadow-[0_0_10px_rgba(249,115,22,0.25)]"
              : "bg-[#f97316] opacity-0 group-hover:opacity-60",
          )}
        />
      ) : null}

      <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.15 }}>
        <Icon
          className={cn(
            "h-5 w-5 shrink-0 transition-[opacity,filter] duration-200 ease-out",
            active ? "opacity-95" : "opacity-70",
          )}
        />
      </motion.div>

      {!collapsed ? <span className="flex-1">{label}</span> : null}

      {!collapsed && unreadCount && unreadCount > 0 ? (
        <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold text-white tabular-nums">
          {unreadCount > 9 ? "9+" : unreadCount}
        </span>
      ) : null}
    </Link>
  );
}

