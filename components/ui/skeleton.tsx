import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-shimmer rounded-lg bg-[linear-gradient(90deg,var(--surface-muted),var(--surface-sunken),var(--surface-muted))]",
        className,
      )}
    />
  );
}
