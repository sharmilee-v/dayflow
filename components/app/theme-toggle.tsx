"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const ORDER = ["light", "dark", "system"] as const;
type Mode = (typeof ORDER)[number];

const META: Record<Mode, { label: string; icon: typeof Sun }> = {
  light: { label: "Light", icon: Sun },
  dark: { label: "Dark", icon: Moon },
  system: { label: "System", icon: Monitor },
};

const subscribe = () => () => {};

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  const current = (mounted && ORDER.includes(theme as Mode) ? (theme as Mode) : "system") as Mode;
  const Icon = META[current].icon;

  const cycle = () => {
    const index = ORDER.indexOf(current);
    setTheme(ORDER[(index + 1) % ORDER.length]);
  };

  return (
    <Tooltip content={`Theme: ${META[current].label}`}>
      <button
        type="button"
        onClick={cycle}
        aria-label="Change theme"
        className={cn(
          "grid size-9 place-items-center rounded-xl text-muted transition-colors hover:bg-surface-muted hover:text-ink",
          className,
        )}
      >
        <Icon className="size-[18px]" />
      </button>
    </Tooltip>
  );
}
