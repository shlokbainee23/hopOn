import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

type Action =
  | { type: "link"; href: string; label: string }
  | { type: "button"; onClick: () => void; label: string };

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: Action;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-white/[0.03] p-8 ring-1 ring-white/[0.06] text-center"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-400 ring-1 ring-brand-500/20">
        {icon}
      </div>
      <div>
        <p className="text-[14px] font-bold text-white">{title}</p>
        {description ? <p className="mt-1 text-xs text-[rgba(255,255,255,0.55)]">{description}</p> : null}
      </div>
      {action ? (
        <div className="mt-1">
          {action.type === "link" ? (
            <Button
              asChild
              variant="secondary"
              size="sm"
              className="h-10 rounded-xl bg-brand-500 px-5 text-xs font-bold text-white shadow-[0_0_50px_rgba(255,122,47,0.25)] hover:shadow-[0_0_70px_rgba(255,122,47,0.35)]"
            >
              <Link to={action.href}>
                {action.label} <span className="ml-1">→</span>
              </Link>
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              className="h-10 rounded-xl bg-brand-500 px-5 text-xs font-bold text-white shadow-[0_0_50px_rgba(255,122,47,0.25)] hover:shadow-[0_0_70px_rgba(255,122,47,0.35)]"
              onClick={action.onClick}
            >
              {action.label} <span className="ml-1">→</span>
            </Button>
          )}
        </div>
      ) : null}
    </motion.div>
  );
}

