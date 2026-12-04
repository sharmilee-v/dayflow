"use client";

import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import {
  AlarmClock,
  CalendarClock,
  CalendarDays,
  Clock,
  Inbox,
  Plus,
  Sparkles,
  Sun,
} from "lucide-react";
import { cn, dayKey, startOfDay } from "@/lib/utils";
import { formatDayTitle } from "@/lib/date";
import { PRIORITY_META } from "@/lib/constants";
import { celebrate } from "@/lib/confetti";
import { openNewTask, TEMPO_EVENTS } from "@/lib/events";
import { useCurrentUser } from "@/components/app/user-context";
import { useLists, useTasks } from "@/hooks/use-data";
import { useTaskMutations } from "@/hooks/use-task-mutations";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { TaskDetail } from "@/components/tasks/task-detail";
import type { Task, TaskList } from "@/lib/types";

type Tone = "danger" | "accent" | "default" | "muted";

interface TimelineGroup {
  key: string;
  title: string;
  subtitle: string;
  tone: Tone;
  icon: typeof Sun;
  tasks: Task[];
}

export function TimelineView() {
  const { user } = useCurrentUser();
  const { data: tasks, isLoading } = useTasks();
  const { data: lists } = useLists();
  const { toggle } = useTaskMutations();

  const [detailId, setDetailId] = useState<string | null>(null);

  useEffect(() => {
    const handler = (event: Event) => {
      const id = (event as CustomEvent<{ id?: string }>).detail?.id;
      if (id) setDetailId(id);
    };
    window.addEventListener(TEMPO_EVENTS.openTask, handler);
    return () => window.removeEventListener(TEMPO_EVENTS.openTask, handler);
  }, []);

  const groups = useMemo<TimelineGroup[]>(() => {
    const active = (tasks ?? []).filter((task) => !task.deletedAt && task.status !== "done");
    const today = startOfDay(new Date());
    const todayTime = today.getTime();

    const overdue: Task[] = [];
    const scheduled = new Map<string, Task[]>();
    const someday: Task[] = [];

    for (const task of active) {
      if (!task.dueDate) {
        someday.push(task);
        continue;
      }
      const due = new Date(task.dueDate);
      if (due.getTime() < todayTime) {
        overdue.push(task);
        continue;
      }
      const key = dayKey(due);
      const bucket = scheduled.get(key) ?? [];
      bucket.push(task);
      scheduled.set(key, bucket);
    }

    overdue.sort(
      (a, b) => new Date(a.dueDate as string).getTime() - new Date(b.dueDate as string).getTime(),
    );

    const result: TimelineGroup[] = [];

    if (overdue.length) {
      result.push({
        key: "overdue",
        title: "Overdue",
        subtitle: "Give these a little love",
        tone: "danger",
        icon: AlarmClock,
        tasks: overdue,
      });
    }

    for (const [key, bucket] of [...scheduled.entries()].sort(([a], [b]) => a.localeCompare(b))) {
      bucket.sort(
        (a, b) =>
          new Date(a.dueDate as string).getTime() - new Date(b.dueDate as string).getTime() ||
          a.order - b.order,
      );
      const date = new Date(bucket[0].dueDate as string);
      const isToday = dayKey(date) === dayKey(today);
      result.push({
        key,
        title: formatDayTitle(date),
        subtitle: format(date, "MMMM d"),
        tone: isToday ? "accent" : "default",
        icon: isToday ? Sun : CalendarClock,
        tasks: bucket,
      });
    }

    if (someday.length) {
      someday.sort((a, b) => a.order - b.order);
      result.push({
        key: "someday",
        title: "Someday",
        subtitle: "No date yet",
        tone: "muted",
        icon: Inbox,
        tasks: someday,
      });
    }

    return result;
  }, [tasks]);

  const total = groups.reduce((sum, group) => sum + group.tasks.length, 0);
  const overdueCount = groups.find((group) => group.key === "overdue")?.tasks.length ?? 0;
  const detailTask = (tasks ?? []).find((task) => task.id === detailId) ?? null;

  const toggleTask = (task: Task) => {
    const completing = task.status !== "done";
    toggle.mutate(task);
    if (completing && user?.settings.confetti !== false) celebrate();
  };

  return (
    <div className="space-y-6">
      <header className="animate-rise flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.18em] text-muted">
            <Clock className="size-3.5" />
            Plan
          </p>
          <h1 className="mt-1.5 font-display text-[1.9rem] font-bold leading-tight tracking-tight text-ink sm:text-[2.2rem]">
            Timeline
          </h1>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
            {total > 0 ? (
              <>
                <span className="font-semibold text-ink">{total}</span> open{" "}
                {total === 1 ? "task" : "tasks"}
                {overdueCount > 0 ? (
                  <>
                    {" "}· <span className="font-semibold text-danger">{overdueCount} overdue</span>
                  </>
                ) : (
                  <> · nothing overdue</>
                )}
                .
              </>
            ) : (
              "Your schedule, in order. It's looking wonderfully clear."
            )}
          </p>
        </div>

        <Button size="sm" onClick={openNewTask} className="gap-1.5">
          <Plus className="size-4" />
          New task
        </Button>
      </header>

      {isLoading && !tasks ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28 w-full rounded-3xl" />
          ))}
        </div>
      ) : groups.length ? (
        <div className="relative">
          <div
            aria-hidden
            className="absolute bottom-4 left-[19px] top-2 w-px bg-[linear-gradient(180deg,var(--accent),var(--line)_35%,var(--line))]"
          />

          <div className="space-y-8">
            {groups.map((group) => {
              const Icon = group.icon;
              return (
                <section key={group.key} className="relative pl-12">
                  <span
                    className={cn(
                      "absolute left-0 top-0 grid size-10 place-items-center rounded-2xl border bg-surface shadow-soft",
                      group.tone === "danger"
                        ? "border-danger/25 text-danger"
                        : group.tone === "accent"
                          ? "border-accent/25 text-accent"
                          : group.tone === "muted"
                            ? "border-line text-muted"
                            : "border-line text-ink-soft",
                    )}
                  >
                    <Icon className="size-[18px]" />
                  </span>

                  <header className="flex items-center justify-between gap-2 pb-2.5">
                    <div>
                      <h2 className="font-display text-base font-semibold tracking-tight text-ink">
                        {group.title}
                      </h2>
                      <p className="text-2xs text-muted">{group.subtitle}</p>
                    </div>
                    <Badge
                      tone={
                        group.tone === "danger"
                          ? "danger"
                          : group.tone === "accent"
                            ? "accent"
                            : group.tone === "muted"
                              ? "neutral"
                              : "outline"
                      }
                    >
                      {group.tasks.length}
                    </Badge>
                  </header>

                  <div className="space-y-2">
                    {group.tasks.map((task) => (
                      <TimelineTask
                        key={task.id}
                        task={task}
                        lists={lists ?? []}
                        onOpen={() => setDetailId(task.id)}
                        onToggle={() => toggleTask(task)}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      ) : (
        <EmptyState
          icon={CalendarDays}
          title="A clear timeline"
          description="Nothing scheduled. Add a task and it'll find its place in time."
          action={
            <Button size="sm" onClick={openNewTask}>
              <Plus className="size-4" />
              Add a task
            </Button>
          }
        />
      )}

      <p className="flex items-center justify-center gap-2 pt-2 text-2xs text-muted/70">
        <Sparkles className="size-3 text-accent" />
        Tick tasks off right here as the day unfolds.
      </p>

      <TaskDetail
        task={detailTask}
        open={Boolean(detailTask)}
        onOpenChange={(open) => {
          if (!open) setDetailId(null);
        }}
        lists={lists ?? []}
        onToggle={toggleTask}
      />
    </div>
  );
}

function TimelineTask({
  task,
  lists,
  onOpen,
  onToggle,
}: {
  task: Task;
  lists: TaskList[];
  onOpen: () => void;
  onToggle: () => void;
}) {
  const list = lists.find((item) => item.id === task.listId);
  const done = task.status === "done";

  return (
    <div className="group flex items-center gap-3 rounded-2xl border border-line bg-surface px-3 py-2.5 shadow-soft transition-all duration-200 hover:border-line-strong hover:shadow-lift">
      <Checkbox
        checked={done}
        onChange={onToggle}
        ariaLabel={done ? "Mark as not done" : "Mark as done"}
      />

      <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left">
        <p className={cn("truncate text-sm font-medium text-ink", done && "line-through text-muted")}>
          {task.title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-2xs text-muted">
          {task.dueDate ? (
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3" />
              {format(new Date(task.dueDate), "h:mm a")}
            </span>
          ) : null}
          {list ? (
            <span className="inline-flex items-center gap-1">
              <span className="grid size-4 place-items-center rounded" style={{ backgroundColor: `${list.color}22` }}>
                {list.emoji}
              </span>
              {list.name}
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1">
            <span className={cn("size-1.5 rounded-full", PRIORITY_META[task.priority].dot)} />
            {PRIORITY_META[task.priority].label}
          </span>
          {task.estimate ? <span>{task.estimate} min</span> : null}
        </div>
      </button>

      {task.favorite ? <span className="text-orange">★</span> : null}
    </div>
  );
}
