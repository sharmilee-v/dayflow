"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { useTheme } from "next-themes";
import {
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  Clock,
  Compass,
  Flame,
  History,
  ListChecks,
  Moon,
  Plus,
  Search,
  Settings,
  Star,
  Sun,
  Timer,
  Trash2,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useTasks, useLists } from "@/hooks/use-data";
import { openNewList, openNewTask, TEMPO_EVENTS } from "@/lib/events";
import { cn } from "@/lib/utils";
import type { Task } from "@/lib/types";

const VIEWS = [
  { href: "/today", label: "Today", icon: Sun },
  { href: "/upcoming", label: "Upcoming", icon: CalendarDays },
  { href: "/calendar", label: "Calendar", icon: CalendarRange },
  { href: "/timeline", label: "Timeline", icon: Clock },
  { href: "/plan", label: "Plan with reality", icon: Compass },
  { href: "/all", label: "All tasks", icon: ListChecks },
  { href: "/favorites", label: "Favorites", icon: Star },
  { href: "/completed", label: "Completed", icon: CheckCircle2 },
  { href: "/habits", label: "Habits", icon: Flame },
  { href: "/focus", label: "Focus timer", icon: Timer },
  { href: "/replay", label: "Day replay", icon: History },
  { href: "/trash", label: "Trash", icon: Trash2 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const { data: tasks } = useTasks();
  const { data: lists } = useLists();

  useEffect(() => {
    const handler = () => setOpen(true);
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener(TEMPO_EVENTS.command, handler);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(TEMPO_EVENTS.command, handler);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const quickTasks = useMemo(
    () =>
      (tasks ?? [])
        .filter((task) => !task.deletedAt && task.status !== "done")
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .slice(0, 40),
    [tasks],
  );

  const run = (action: () => void) => {
    setOpen(false);
    action();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showClose={false}
        className="top-[18%] max-w-xl translate-y-0 overflow-hidden p-0"
      >
        <DialogTitle className="sr-only">Command menu</DialogTitle>
        <Command
          loop
          className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:text-2xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.14em] [&_[cmdk-group-heading]]:text-muted"
        >
          <div className="flex items-center gap-3 border-b border-line px-4">
            <Search className="size-4.5 shrink-0 text-muted" />
            <Command.Input
              autoFocus
              placeholder="Search tasks, lists, actions…"
              className="h-14 w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted/70"
            />
            <kbd className="rounded-md border border-line bg-surface-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-[380px] overflow-y-auto overflow-x-hidden p-2 scrollbar-thin">
            <Command.Empty className="px-3 py-8 text-center text-sm text-muted">
              Nothing found. Try “new task”.
            </Command.Empty>

            <Command.Group heading="Actions">
              <Item
                icon={<Plus className="size-4" />}
                onSelect={() => run(() => openNewTask())}
                keywords={["create", "add", "todo"]}
              >
                Create a task
              </Item>
              <Item
                icon={<Plus className="size-4" />}
                onSelect={() => run(() => openNewList())}
                keywords={["create", "add", "group"]}
              >
                Create a list
              </Item>
              <Item
                icon={resolvedTheme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
                onSelect={() =>
                  run(() => setTheme(resolvedTheme === "dark" ? "light" : "dark"))
                }
                keywords={["theme", "light", "dark"]}
              >
                Switch to {resolvedTheme === "dark" ? "light" : "dark"} theme
              </Item>
            </Command.Group>

            <Command.Group heading="Views">
              {VIEWS.map((view) => (
                <Item
                  key={view.href}
                  icon={<view.icon className="size-4" />}
                  onSelect={() => run(() => router.push(view.href))}
                  keywords={[view.label]}
                >
                  {view.label}
                </Item>
              ))}
            </Command.Group>

            {lists?.length ? (
              <Command.Group heading="Lists">
                {lists.map((list) => (
                  <Item
                    key={list.id}
                    icon={<span className="text-sm">{list.emoji}</span>}
                    onSelect={() => run(() => router.push(`/list/${list.id}`))}
                    keywords={[list.name]}
                  >
                    {list.name}
                  </Item>
                ))}
              </Command.Group>
            ) : null}

            {quickTasks.length ? (
              <Command.Group heading="Tasks">
                {quickTasks.map((task) => (
                  <Item
                    key={task.id}
                    icon={<CheckCircle2 className="size-4" />}
                    onSelect={() =>
                      run(() =>
                        window.dispatchEvent(
                          new CustomEvent<{ id: string }>(TEMPO_EVENTS.openTask, {
                            detail: { id: task.id },
                          }),
                        ),
                      )
                    }
                    keywords={[task.title, ...task.tags]}
                    hint={task.dueDate ? "Scheduled" : undefined}
                  >
                    {task.title}
                  </Item>
                ))}
              </Command.Group>
            ) : null}
          </Command.List>

          <div className="flex items-center justify-between border-t border-line px-4 py-2.5 text-2xs text-muted">
            <span className="flex items-center gap-1.5">
              <kbd className="rounded border border-line bg-surface-muted px-1 py-0.5">↑</kbd>
              <kbd className="rounded border border-line bg-surface-muted px-1 py-0.5">↓</kbd>
              to navigate
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="rounded border border-line bg-surface-muted px-1 py-0.5">↵</kbd>
              to select
            </span>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

function Item({
  children,
  icon,
  onSelect,
  keywords,
  hint,
}: {
  children: React.ReactNode;
  icon: React.ReactNode;
  onSelect: () => void;
  keywords?: string[];
  hint?: string;
}) {
  return (
    <Command.Item
      value={[String(children), ...(keywords ?? []), hint ?? ""].join(" ")}
      onSelect={onSelect}
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm text-ink-soft outline-none transition-colors",
        "data-[selected=true]:bg-surface-muted data-[selected=true]:text-ink",
        "aria-selected:bg-surface-muted",
      )}
    >
      <span className="text-muted">{icon}</span>
      <span className="flex-1 truncate">{children}</span>
      {hint ? <span className="text-2xs text-muted">{hint}</span> : null}
    </Command.Item>
  );
}

export type { Task };
