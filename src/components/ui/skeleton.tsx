import { cn } from "@/utils/cn";

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-xl bg-zinc-800/80 ring-1 ring-white/[0.04]", className)}
      {...props}
    />
  );
}

export { Skeleton };
