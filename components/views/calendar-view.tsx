"use client";

import { useEffect, useMemo, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday as isDateToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { CalendarDays, ChevronLeft, ChevronRight, Clock, Plus, Sparkles } from "lucide-react";
import { cn, dayKey, startOfDay } from "@/lib/utils";
import { PRIORITY_META } from "@/lib/constants";
import { celebrate } from "@/lib/confetti";
import { openNewTask, TEMPO_EVENTS } from "@/lib/events";
import { useCurrentUser } from "@/components/app/user-context";
import { useLists, useTasks } from "@/hooks/use-data";
import { useTaskMutations } from "@/hooks/use-task-mutations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { TaskDetail } from "@/components/tasks/task-detail";
import type { Task } from "@/lib/types";

export function CalendarView() {
  const { user } = useCurrentUser();
  const { data: tasks, isLoading } = useTasks();
  const { data: lists } = useLists();
  const { create, toggle } = useTaskMutations();

  const weekStartsOn = user?.settings.weekStartsOn ?? 1;

  const [cursor, setCursor] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState(() => startOfDay(new Date()));
  const [draft, setDraft] = useState("");
  const [detailId, setDetailId] = useState<string | null>(null);

  useEffect(() => {
    const handler = (event: Event) => {
      const id = (event as CustomEvent<{ id?: string }>).detail?.id;
      if (id) setDetailId(id);
    };
    window.addEventListener(TEMPO_EVENTS.openTask, handler);
    return () => window.removeEventListener(TEMPO_EVENTS.openTask, handler);
  }, []);

  const days = useMemo(
    () =>
      eachDayOfInterval({
        start: startOfWeek(startOfMonth(cursor), { weekStartsOn }),
        end: endOfWeek(endOfMonth(cursor), { weekStartsOn }),
      }),
    [cursor, weekStartsOn],
  );

  const weekdays = useMemo(
    () =>
      eachDayOfInterval({
        start: startOfWeek(new Date(), { weekStartsOn }),
        end: endOfWeek(new Date(), { weekStartsOn }),
      }),
    [weekStartsOn],
  );

  const byDay = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of tasks ?? []) {
      if (task.deletedAt || !task.dueDate) continue;
      const key = dayKey(task.dueDate);
      const bucket = map.get(key) ?? [];
      bucket.push(task);
      map.set(key, bucket);
    }
    for (const bucket of map.values()) {
      bucket.sort((a, b) => {
        const av = a.dueDate ? new Date(a.dueDate).getTime() : Number.POSITIVE_INFINITY;
        const bv = b.dueDate ? new Date(b.dueDate).getTime() : Number.POSITIVE_INFINITY;
        return av - bv || a.order - b.order;
      });
    }
    return map;
  }, [tasks]);

  const selectedTasks = byDay.get(dayKey(selected)) ?? [];
  const detailTask = (tasks ?? []).find((task) => task.id === detailId) ?? null;

  const toggleTask = (task: Task) => {
    const completing = task.status !== "done";
    toggle.mutate(task);
    if (completing && user?.settings.confetti !== false) celebrate();
  };

  const openTask = (id: string) => setDetailId(id);

  const addTask = () => {
    const title = draft.trim();
    if (!title) return;
    const due = startOfDay(selected);
    due.setHours(9, 0, 0, 0);
    create.mutate(
      { title, dueDate: due.toISOString() },
      { onSuccess: () => setDraft("") },
    );
  };

  const goToday = () => {
    const now = new Date();
    setCursor(startOfMonth(now));
    setSelected(startOfDay(now));
  };

  return (
    <div className="space-y-6">
      <header className="animate-rise flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.18em] text-muted">
            <CalendarDays className="size-3.5" />
            Plan
          </p>
          <h1 className="mt-1.5 font-display text-[1.9rem] font-bold leading-tight tracking-tight text-ink sm:text-[2.2rem]">
            Calendar
          </h1>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
            Every due date, laid out in time. Pick a day to see it clearly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={goToday}>
            Today
          </Button>
          <div className="flex items-center gap-1 rounded-xl border border-line bg-surface p-1 shadow-soft">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Previous month"
              onClick={() => setCursor((value) => subMonths(value, 1))}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <span className="min-w-[124px] text-center text-sm font-semibold tabular text-ink">
              {format(cursor, "MMMM yyyy")}
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Next month"
              onClick={() => setCursor((value) => addMonths(value, 1))}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
          <Button size="sm" onClick={openNewTask} className="gap-1.5">
            <Plus className="size-4" />
            New task
          </Button>
        </div>
      </header>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className="min-w-0 rounded-3xl border border-line bg-surface p-2.5 shadow-soft sm:p-4">
          <div className="mb-1.5 grid grid-cols-7 gap-1">
            {weekdays.map((day) => (
              <div
                key={dayKey(day)}
                className="py-1 text-center text-2xs font-semibold uppercase tracking-[0.1em] text-muted"
              >
                {format(day, "EEE")}
              </div>
            ))}
          </div>

          {isLoading && !tasks ? (
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: 35 }).map((_, index) => (
                <Skeleton key={index} className="h-[86px] rounded-xl sm:h-[108px]" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-1">
              {days.map((day) => {
                const dayTasks = byDay.get(dayKey(day)) ?? [];
                const inMonth = isSameMonth(day, cursor);
                const selectedDay = isSameDay(day, selected);
                const today = isDateToday(day);
                return (
                  <button
                    key={dayKey(day)}
                    type="button"
                    onClick={() => setSelected(startOfDay(day))}
                    aria-pressed={selectedDay}
                    aria-label={format(day, "EEEE, MMMM d")}
                    className={cn(
                      "group flex min-h-[86px] flex-col rounded-xl border p-1.5 text-left transition-colors sm:min-h-[108px] sm:p-2",
                      inMonth
                        ? "border-line/70 bg-surface hover:border-line-strong hover:bg-surface-muted/50"
                        : "border-transparent bg-surface-muted/30 text-muted",
                      today && "bg-accent-soft/50",
                      selectedDay && "border-accent/60 bg-accent-soft/60 ring-2 ring-accent/15",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold tabular",
                        today
                          ? "bg-accent text-white"
                          : inMonth
                            ? "text-ink"
                            : "text-muted",
                      )}
                    >
                      {format(day, "d")}
                    </span>

                    <div className="mt-1 hidden min-w-0 space-y-1 sm:block">
                      {dayTasks.slice(0, 2).map((task) => (
                        <span
                          key={task.id}
                          className={cn(
                            "flex items-center gap-1 rounded-md bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium text-ink-soft",
                            task.status === "done" && "text-muted line-through opacity-60",
                          )}
                        >
                          <span
                            className={cn(
                              "size-1.5 shrink-0 rounded-full",
                              PRIORITY_META[task.priority].dot,
                            )}
                          />
                          <span className="truncate">{task.title}</span>
                        </span>
                      ))}
                      {dayTasks.length > 2 ? (
                        <span className="block px-1.5 text-[10px] font-medium text-muted">
                          +{dayTasks.length - 2} more
                        </span>
                      ) : null}
                    </div>

                    {dayTasks.length ? (
                      <div className="mt-auto flex flex-wrap gap-0.5 pt-1 sm:hidden">
                        {dayTasks.slice(0, 4).map((task) => (
                          <span
                            key={task.id}
                            className={cn(
                              "size-1.5 rounded-full",
                              task.status === "done"
                                ? "bg-mint"
                                : PRIORITY_META[task.priority].dot,
                            )}
                          />
                        ))}
                      </div>
                    ) : null}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <aside className="xl:sticky xl:top-24 xl:self-start">
          <div className="rounded-3xl border border-line bg-surface p-5 shadow-soft">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-semibold tracking-tight text-ink">
                  {format(selected, "EEEE")}
                </h2>
                <p className="text-xs text-muted">{format(selected, "MMMM d, yyyy")}</p>
              </div>
              <span className="rounded-full bg-surface-muted px-2.5 py-1 text-2xs font-semibold text-muted">
                {selectedTasks.length} {selectedTasks.length === 1 ? "task" : "tasks"}
              </span>
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                addTask();
              }}
              className="mt-4 flex items-center gap-2"
            >
              <Input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Add a task for this day…"
                className="h-9 text-xs"
                aria-label="Quick add task"
              />
              <Button
                type="submit"
                size="icon-sm"
                aria-label="Add task"
                disabled={!draft.trim() || create.isPending}
              >
                <Plus className="size-4" />
              </Button>
            </form>

            <div className="mt-4 space-y-1.5">
              {selectedTasks.length ? (
                selectedTasks.map((task) => {
                  const list = lists?.find((item) => item.id === task.listId);
                  const done = task.status === "done";
                  return (
                    <div
                      key={task.id}
                      className="group flex items-start gap-2.5 rounded-xl border border-transparent px-1.5 py-2 transition-colors hover:border-line hover:bg-surface-muted/60"
                    >
                      <Checkbox
                        checked={done}
                        onChange={() => toggleTask(task)}
                        className="mt-0.5"
                        ariaLabel={done ? "Mark as not done" : "Mark as done"}
                      />
                      <button
                        type="button"
                        onClick={() => openTask(task.id)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p
                          className={cn(
                            "truncate text-sm font-medium text-ink",
                            done && "text-muted line-through",
                          )}
                        >
                          {task.title}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-2xs text-muted">
                          {task.dueDate ? (
                            <span className="inline-flex items-center gap-1">
                              <Clock className="size-3" />
                              {format(new Date(task.dueDate), "h:mm a")}
                            </span>
                          ) : null}
                          {list ? (
                            <span className="inline-flex items-center gap-1">
                              <span>{list.emoji}</span>
                              {list.name}
                            </span>
                          ) : null}
                        </div>
                      </button>
                      <span
                        className={cn(
                          "mt-1.5 size-2 shrink-0 rounded-full",
                          PRIORITY_META[task.priority].dot,
                        )}
                      />
                    </div>
                  );
                })
              ) : (
                <div className="rounded-2xl border border-dashed border-line px-4 py-8 text-center">
                  <Sparkles className="mx-auto size-5 text-accent" />
                  <p className="mt-2 text-sm font-medium text-ink">Nothing scheduled</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">
                    A clear day. Add one small thing, or leave room to breathe.
                  </p>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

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
