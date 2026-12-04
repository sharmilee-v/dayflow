"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LockKeyhole, SlidersHorizontal, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/settings", label: "Preferences", icon: SlidersHorizontal, exact: true },
  { href: "/settings/profile", label: "Profile", icon: UserRound, exact: false },
  { href: "/settings/security", label: "Security", icon: LockKeyhole, exact: false },
];

export function SettingsNav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 overflow-x-auto rounded-2xl border border-line bg-surface p-1.5 shadow-soft lg:flex-col lg:overflow-visible">
      {ITEMS.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors lg:w-full",
              active
                ? "bg-accent-soft text-accent"
                : "text-ink-soft hover:bg-surface-muted hover:text-ink",
            )}
          >
            <Icon className={cn("size-4", active ? "text-accent" : "text-muted")} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
