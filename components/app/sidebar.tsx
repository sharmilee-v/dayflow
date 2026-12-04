"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  Clock,
  Compass,
  Flame,
  History,
  Leaf,
  ListChecks,
  MoreHorizontal,
  Pencil,
  Plus,
  Star,
  Sun,
  Timer,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useTasks, useLists } from "@/hooks/use-data";
import { useListMutations } from "@/hooks/use-list-mutations";
import { computeStreak, viewCounts } from "@/lib/stats";
import { TEMPO_EVENTS, openNewList, openNewTask } from "@/lib/events";
import { Logo } from "./logo";
import { ListDialog } from "./list-dialog";
import type { TaskList } from "@/lib/types";

type CountKey = "today" | "upcoming" | "all" | "favorites" | "completed" | "trash";

const PRIMARY: { href: string; label: string; icon: typeof Sun; key?: CountKey }[] = [
  { href: "/today", label: "Today", icon: Sun, key: "today" },
  { href: "/upcoming", label: "Upcoming", icon: CalendarDays, key: "upcoming" },
  { href: "/calendar", label: "Calendar", icon: CalendarRange },
  { href: "/timeline", label: "Timeline", icon: Clock },
  { href: "/plan", label: "Plan", icon: Compass },
  { href: "/all", label: "All tasks", icon: ListChecks, key: "all" },
  { href: "/favorites", label: "Favorites", icon: Star, key: "favorites" },
  { href: "/completed", label: "Completed", icon: CheckCircle2, key: "completed" },
];

function NavLink({
  href,
  label,
  icon: Icon,
  count,
  active,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: typeof Sun;
  count?: number;
  active: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors duration-200",
        active
          ? "bg-accent-soft text-accent"
          : "text-ink-soft hover:bg-surface-muted hover:text-ink",
      )}
    >
      <Icon
        className={cn(
          "size-[18px] transition-colors",
          active ? "text-accent" : "text-muted group-hover:text-ink-soft",
        )}
      />
      <span className="flex-1 truncate">{label}</span>
      {typeof count === "number" && count > 0 ? (
        <span
          className={cn(
            "tabular text-xs font-semibold",
            active ? "text-accent" : "text-muted",
          )}
        >
          {count}
        </span>
      ) : null}
    </Link>
  );
}

function RitualLink({
  href,
  label,
  icon: Icon,
  active,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: typeof Sun;
  active: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "flex flex-col items-center gap-1 rounded-xl border px-1.5 py-2 text-[10px] font-semibold transition-colors",
        active
          ? "border-accent/35 bg-accent-soft text-accent"
          : "border-line bg-surface/60 text-ink-soft hover:border-line-strong hover:bg-surface-muted hover:text-ink",
      )}
    >
      <Icon className="size-4 shrink-0" />
      {label}
    </Link>
  );
}

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { data: tasks, isLoading } = useTasks();
  const { data: lists } = useLists();
  const { remove } = useListMutations();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<TaskList | undefined>(undefined);

  useEffect(() => {
    const handler = () => {
      setEditing(undefined);
      setDialogOpen(true);
    };
    window.addEventListener(TEMPO_EVENTS.newList, handler);
    return () => window.removeEventListener(TEMPO_EVENTS.newList, handler);
  }, []);

  const counts = useMemo(() => viewCounts(tasks ?? []), [tasks]);
  const streak = useMemo(() => computeStreak(tasks ?? []), [tasks]);

  const listCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const task of tasks ?? []) {
      if (task.deletedAt || task.status === "done" || !task.listId) continue;
      map.set(task.listId, (map.get(task.listId) ?? 0) + 1);
    }
    return map;
  }, [tasks]);

  const isActive = (href: string) =>
    pathname === href || (href !== "/today" && pathname.startsWith(`${href}/`));

  return (
    <>
      <div className="flex h-16 shrink-0 items-center px-5">
        <Logo />
      </div>

      <div className="px-3">
        <Button
          onClick={() => {
            onNavigate?.();
            openNewTask();
          }}
          className="w-full justify-start gap-2.5 pl-3"
        >
          <span className="grid size-5 place-items-center rounded-md bg-white/20">
            <Plus className="size-3.5" strokeWidth={3} />
          </span>
          New task
          <Kbd className="ml-auto hidden border-white/25 bg-white/15 text-white/80 lg:inline-flex">
            N
          </Kbd>
        </Button>
      </div>

      <div className="mt-5 min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-4 scrollbar-thin">
        <nav className="space-y-0.5">
          {PRIMARY.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              label={item.label}
              icon={item.icon}
              count={item.key ? counts[item.key] : undefined}
              active={isActive(item.href)}
              onNavigate={onNavigate}
            />
          ))}
        </nav>

        <div className="mt-6 flex items-center justify-between px-2">
          <span className="text-2xs font-semibold uppercase tracking-[0.16em] text-muted">Lists</span>
          <button
            type="button"
            onClick={() => {
              setEditing(undefined);
              setDialogOpen(true);
            }}
            className="grid size-6 place-items-center rounded-md text-muted transition-colors hover:bg-surface-muted hover:text-ink"
            aria-label="Create list"
          >
            <Plus className="size-3.5" />
          </button>
        </div>

        <div className="mt-2 space-y-0.5">
        {isLoading && !lists
          ? Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-9 w-full" />
            ))
          : (lists ?? []).map((list) => {
              const active = pathname === `/list/${list.id}`;
              return (
                <div key={list.id} className="group/list relative">
                  <Link
                    href={`/list/${list.id}`}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-3 rounded-xl py-2 pl-3 pr-9 text-sm font-medium transition-colors",
                      active
                        ? "bg-surface-muted text-ink"
                        : "text-ink-soft hover:bg-surface-muted hover:text-ink",
                    )}
                  >
                    <span
                      className="grid size-5 shrink-0 place-items-center rounded-md text-[11px]"
                      style={{ backgroundColor: `${list.color}22` }}
                    >
                      {list.emoji}
                    </span>
                    <span className="flex-1 truncate">{list.name}</span>
                    {listCounts.get(list.id) ? (
                      <span className="tabular text-xs text-muted">{listCounts.get(list.id)}</span>
                    ) : null}
                  </Link>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        aria-label={`Options for ${list.name}`}
                        className="absolute right-1 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted opacity-0 transition-opacity hover:bg-surface hover:text-ink focus-visible:opacity-100 group-hover/list:opacity-100"
                      >
                        <MoreHorizontal className="size-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="min-w-40">
                      <DropdownMenuItem
                        onSelect={() => {
                          setEditing(list);
                          setDialogOpen(true);
                        }}
                      >
                        <Pencil className="size-4 text-muted" />
                        Edit list
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        tone="danger"
                        onSelect={() => remove.mutate(list)}
                      >
                        <Trash2 className="size-4" />
                        Delete list
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              );
            })}

        <button
          type="button"
          onClick={() => {
            setEditing(undefined);
            setDialogOpen(true);
          }}
          className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-surface-muted hover:text-ink"
        >
          <span className="grid size-5 place-items-center rounded-md border border-dashed border-line-strong">
            <Plus className="size-3" />
          </span>
          Add list
        </button>
        </div>
      </div>

      <div className="shrink-0 space-y-2.5 border-t border-line p-3">
        <div className="grid grid-cols-4 gap-1.5">
          <RitualLink
            href="/habits"
            label="Habits"
            icon={Leaf}
            active={isActive("/habits")}
            onNavigate={onNavigate}
          />
          <RitualLink
            href="/focus"
            label="Focus"
            icon={Timer}
            active={isActive("/focus")}
            onNavigate={onNavigate}
          />
          <RitualLink
            href="/replay"
            label="Replay"
            icon={History}
            active={isActive("/replay")}
            onNavigate={onNavigate}
          />
          <RitualLink
            href="/trash"
            label="Trash"
            icon={Trash2}
            active={isActive("/trash")}
            onNavigate={onNavigate}
          />
        </div>

        <Link
          href="/today"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-xl border border-line bg-[linear-gradient(135deg,var(--accent-soft),transparent_70%)] px-2.5 py-2 transition-colors hover:border-line-strong"
        >
          <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-orange/15 text-orange">
            <Flame className="size-3.5" />
          </span>
          <span className="min-w-0 flex-1 truncate text-xs font-semibold text-ink">
            {streak > 0 ? `${streak} day streak` : "Start a streak"}
          </span>
          <span className="shrink-0 text-[10px] text-muted">
            {streak > 0 ? "keep it alive" : "finish one"}
          </span>
        </Link>
      </div>

      <ListDialog open={dialogOpen} onOpenChange={setDialogOpen} list={editing} />
    </>
  );
}

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[272px] flex-col border-r border-line bg-surface/65 backdrop-blur-2xl lg:flex">
      <SidebarContent />
    </aside>
  );
}

export function MobileSidebar({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="flex w-[290px] flex-col gap-0 p-0">
        <SheetTitle className="sr-only">Navigation</SheetTitle>
        <SidebarContent onNavigate={() => onOpenChange(false)} />
      </SheetContent>
    </Sheet>
  );
}

export { openNewList };
