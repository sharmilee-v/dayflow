"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function Checkbox({
  checked,
  onChange,
  className,
  ariaLabel,
}: {
  checked: boolean;
  onChange: () => void;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={ariaLabel ?? (checked ? "Mark as not done" : "Mark as done")}
      onClick={(event) => {
        event.stopPropagation();
        onChange();
      }}
      className={cn(
        "grid size-5 shrink-0 place-items-center rounded-full border-2 outline-none transition-all duration-200 focus-visible:ring-4 focus-visible:ring-accent/20",
        checked
          ? "animate-pop border-mint bg-mint text-white"
          : "border-line-strong text-transparent hover:border-accent hover:bg-accent-soft",
        className,
      )}
    >
      <Check className="size-3" strokeWidth={3.5} />
    </button>
  );
}
