"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarRange, ListChecks, Plus, Settings, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { openNewTask } from "@/lib/events";

const ITEMS = [
  { href: "/today", label: "Today", icon: Sun },
  { href: "/calendar", label: "Calendar", icon: CalendarRange },
  { href: "/all", label: "All", icon: ListChecks },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/85 backdrop-blur-2xl lg:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-5 items-center px-2 pb-[max(env(safe-area-inset-bottom),0.375rem)] pt-1.5">
        {ITEMS.slice(0, 2).map((item) => (
          <MobileLink key={item.href} {...item} active={pathname === item.href} />
        ))}

        <div className="flex justify-center">
          <button
            type="button"
            onClick={openNewTask}
            aria-label="New task"
            className="-mt-4 grid size-12 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--accent),var(--pink))] text-white shadow-[0_12px_24px_-10px_var(--accent)] transition-transform active:scale-95"
          >
            <Plus className="size-5.5" strokeWidth={2.6} />
          </button>
        </div>

        {ITEMS.slice(2).map((item) => (
          <MobileLink
            key={item.href}
            {...item}
            active={pathname === item.href || pathname.startsWith(`${item.href}/`)}
          />
        ))}
      </div>
    </nav>
  );
}

function MobileLink({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: typeof Sun;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex flex-col items-center gap-0.5 rounded-lg px-1 py-1.5 text-[10px] font-medium transition-colors",
        active ? "text-accent" : "text-muted hover:text-ink",
      )}
    >
      <Icon className="size-[19px]" />
      {label}
    </Link>
  );
}
