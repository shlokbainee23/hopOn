import type { HTMLAttributes } from "react";
import { cn } from "@/utils/cn";

type Props = HTMLAttributes<HTMLDivElement> & {
  orangeGlow?: boolean;
};

export function GlassCard({ className, orangeGlow, children, ...rest }: Props) {
  return (
    <div className={cn("glass", orangeGlow && "orange-glow", className)} {...rest}>
      {children}
    </div>
  );
}
