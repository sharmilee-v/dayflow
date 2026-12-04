import { cn } from "@/lib/utils";

export function Kbd({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-[6px] border border-line bg-surface-muted px-1.5 font-sans text-[10px] font-semibold text-muted",
        className,
      )}
    >
      {children}
    </kbd>
  );
}
