import Link from "next/link";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  href = "/today",
  className,
  compact = false,
}: {
  href?: string;
  className?: string;
  compact?: boolean;
}) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-2.5", className)}>
      <span className="relative grid size-9 place-items-center overflow-hidden rounded-[13px] bg-[linear-gradient(135deg,var(--accent),var(--pink)_55%,var(--orange))] text-white shadow-[0_10px_22px_-10px_var(--accent)] transition-transform duration-300 group-hover:-rotate-6">
        <Sparkles className="size-4.5" strokeWidth={2.4} />
        <span className="absolute inset-0 bg-[radial-gradient(circle_at_25%_15%,rgba(255,255,255,0.55),transparent_55%)]" />
      </span>
      {compact ? null : (
        <span className="font-display text-[1.35rem] font-bold leading-none tracking-[-0.03em] text-ink">
          dayflow<span className="text-gradient">.</span>
        </span>
      )}
    </Link>
  );
}
