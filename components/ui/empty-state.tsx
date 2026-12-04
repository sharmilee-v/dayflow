import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
  tone = "accent",
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  tone?: "accent" | "mint" | "muted";
}) {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center overflow-hidden rounded-3xl border border-dashed border-line-strong bg-surface/60 px-6 py-14 text-center",
        className,
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute -top-20 left-1/2 h-52 w-80 -translate-x-1/2 rounded-full blur-3xl",
          tone === "mint" ? "bg-mint/15" : tone === "muted" ? "bg-muted/10" : "bg-accent/15",
        )}
      />
      <div className="relative mb-4 grid size-14 place-items-center rounded-2xl border border-line bg-surface shadow-soft">
        <Icon className={cn("size-6", tone === "mint" ? "text-mint" : tone === "muted" ? "text-muted" : "text-accent")} />
      </div>
      <h3 className="relative font-display text-lg font-semibold text-ink">{title}</h3>
      {description ? (
        <p className="relative mt-1.5 max-w-sm text-pretty text-sm leading-relaxed text-muted">{description}</p>
      ) : null}
      {action ? <div className="relative mt-5">{action}</div> : null}
    </div>
  );
}
