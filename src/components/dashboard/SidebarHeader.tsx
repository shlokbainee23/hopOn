import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { cn } from "@/utils/cn";

export function SidebarHeader({
  collapsed,
}: {
  collapsed: boolean;
}) {
  return (
    <div className="flex h-16 items-center justify-between border-b border-white/10 bg-[rgba(10,10,14,0.38)] px-3">
      <Link
        to="/"
        className={cn(
          "flex min-w-0 items-center",
          collapsed ? "justify-start" : "gap-2.5",
        )}
        title="HopOn — home & landing"
      >
        <motion.div
          whileHover={{ scale: 1.03 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 shadow-[0_10px_28px_rgba(249,115,22,0.28)] ring-1 ring-orange-300/20"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-xl bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.2),transparent_55%)]"
          />
          <span className="relative text-sm font-extrabold tracking-tight text-white">H</span>
        </motion.div>

        <motion.div
          initial={false}
          animate={{
            opacity: collapsed ? 0 : 1,
            width: collapsed ? 0 : "auto",
            marginLeft: collapsed ? 0 : 10,
          }}
          transition={{ duration: 0.22, ease: "easeInOut" }}
          className="overflow-hidden"
        >
          <span className="block font-sans text-base font-extrabold tracking-tight text-white">HOP ON</span>
        </motion.div>
      </Link>
    </div>
  );
}

