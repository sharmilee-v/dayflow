"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  ArrowDownUp,
  CalendarDays,
  CheckCircle2,
  Filter,
  Inbox,
  Plus,
  RotateCcw,
  Search,
  Star,
  Sun,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { cn, dayKey, endOfDay, isToday, startOfDay, uid } from "@/lib/utils";
import { SORT_OPTIONS, PRIORITY_META, PRIORITY_ORDER, type SortKey } from "@/lib/constants";
import { describeDue, formatDayTitle, greeting, longDate } from "@/lib/date";
import { openNewTask, TEMPO_EVENTS } from "@/lib/events";
import { celebrate, bigCelebration } from "@/lib/confetti";
import { useCurrentUser } from "@/components/app/user-context";
import { useLists, useTasks } from "@/hooks/use-data";
import { useTaskMutations } from "@/hooks/use-task-mutations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TaskComposer } from "@/components/tasks/task-composer";
import { TaskGroup } from "@/components/tasks/task-group";
import { TaskDetail } from "@/components/tasks/task-detail";
import { TodayStats } from "./today-stats";
import type { Priority, Task, TaskList } from "@/lib/types";

export type BoardView =
  | "today"
  | "upcoming"
  | "all"
  | "favorites"
  | "completed"
  | "trash"
  | "list";

interface Group {
  key: string;
  title: string;
  tone?: "default" | "danger" | "mint" | "accent";
  subtitle?: string;
  tasks: Task[];
  collapsible?: boolean;
  hideHeader?: boolean;
}

const VIEW_COPY: Record<Exclude<BoardView, "list">, { title: string; subtitle: string; icon: typeof Sun }> = {
  today: { title: "Today", subtitle: "", icon: Sun },
  upcoming: { title: "Upcoming", subtitle: "The next two weeks, mapped out.", icon: CalendarDays },
  all: { title: "All tasks", subtitle: "Everything that's still open, in one place.", icon: Inbox },
  favorites: { title: "Favorites", subtitle: "Your starred tasks, always within reach.", icon: Star },
  completed: { title: "Completed", subtitle: "Everything you've shipped. Look how far you've come.", icon: CheckCircle2 },
  trash: { title: "Trash", subtitle: "Deleted tasks rest here until you clear them.", icon: Trash2 },
};

const subscribe = () => () => {};

function sortTasks(tasks: Task[], view: BoardView, sort: SortKey) {
  const copy = [...tasks];
  if (view === "completed") {
    return copy.sort((a, b) => (b.completedAt ?? "").localeCompare(a.completedAt ?? ""));
  }
  if (view === "trash") {
    return copy.sort((a, b) => (b.deletedAt ?? "").localeCompare(a.deletedAt ?? ""));
  }
  switch (sort) {
    case "due":
      return copy.sort((a, b) => {
        const av = a.dueDate ? new Date(a.dueDate).getTime() : Number.POSITIVE_INFINITY;
        const bv = b.dueDate ? new Date(b.dueDate).getTime() : Number.POSITIVE_INFINITY;
        return av - bv;
      });
    case "priority":
      return copy.sort(
        (a, b) => PRIORITY_ORDER.indexOf(b.priority) - PRIORITY_ORDER.indexOf(a.priority),
      );
    case "created":
      return copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case "alpha":
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    default:
      return copy.sort((a, b) => a.order - b.order);
  }
}

export function TaskBoard({
  view,
  listId,
}: {
  view: BoardView;
  listId?: string;
}) {
  const { user } = useCurrentUser();
  const { data: tasks, isLoading } = useTasks();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const { data: lists } = useLists();
  const { create, update, toggle, remove, bulk, reorder } = useTaskMutations();

  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState<Priority | "all">("all");
  const [tag, setTag] = useState<string | null>(null);
  const [sort, setSort] = useState<SortKey>("manual");
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [detailId, setDetailId] = useState<string | null>(null);
  const [purgeIds, setPurgeIds] = useState<string[] | null>(null);

  useEffect(() => {
    const handler = (event: Event) => {
      const id = (event as CustomEvent<{ id?: string }>).detail?.id;
      if (id) setDetailId(id);
    };
    window.addEventListener(TEMPO_EVENTS.openTask, handler);
    return () => window.removeEventListener(TEMPO_EVENTS.openTask, handler);
  }, []);

  const currentList = lists?.find((list) => list.id === listId) ?? null;

  const filtered = useMemo(() => {
    const source = tasks ?? [];
    const today = startOfDay(new Date());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const horizon = new Date(today);
    horizon.setDate(horizon.getDate() + 15);
    const active = source.filter((task) => !task.deletedAt);

    let scoped: Task[] = [];
    switch (view) {
      case "today":
        scoped = source.filter((task) => {
          if (task.deletedAt) return false;
          if (task.status === "done") return task.completedAt ? isToday(task.completedAt) : false;
          if (!task.dueDate) return false;
          return new Date(task.dueDate).getTime() < endOfDay(today).getTime();
        });
        break;
      case "upcoming":
        scoped = active.filter((task) => {
          if (task.status === "done" || !task.dueDate) return false;
          const due = new Date(task.dueDate).getTime();
          return due >= tomorrow.getTime() && due < endOfDay(horizon).getTime();
        });
        break;
      case "all":
        scoped = active.filter((task) => task.status !== "done");
        break;
      case "favorites":
        scoped = active.filter((task) => task.status !== "done" && task.favorite);
        break;
      case "completed":
        scoped = active.filter((task) => task.status === "done");
        break;
      case "trash":
        scoped = source.filter((task) => task.deletedAt);
        break;
      case "list":
        scoped = active.filter((task) => task.status !== "done" && task.listId === listId);
        break;
    }

    const query = search.trim().toLowerCase();

    const result = scoped.filter((task) => {
      if (priority !== "all" && task.priority !== priority) return false;
      if (tag && !task.tags.includes(tag)) return false;
      if (!query) return true;
      return (
        task.title.toLowerCase().includes(query) ||
        task.notes.toLowerCase().includes(query) ||
        task.tags.some((value) => value.includes(query))
      );
    });

    return sortTasks(result, view, sort);
  }, [tasks, view, listId, search, priority, tag, sort]);

  const groups = useMemo<Group[]>(() => {
    if (view === "today") {
      const start = startOfDay(new Date()).getTime();
      const overdue = filtered.filter(
        (task) =>
          task.status !== "done" && task.dueDate && new Date(task.dueDate).getTime() < start,
      );
      const open = filtered.filter(
        (task) =>
          task.status !== "done" && task.dueDate && new Date(task.dueDate).getTime() >= start,
      );
      const done = filtered.filter((task) => task.status === "done");

      const result: Group[] = [];
      if (overdue.length) {
        result.push({ key: "overdue", title: "Overdue", tone: "danger", tasks: overdue });
      }
      if (open.length) {
        result.push({
          key: "today",
          title: "Scheduled today",
          tone: "accent",
          tasks: open,
        });
      }
      if (done.length) {
        result.push({
          key: "done",
          title: "Done today",
          tone: "mint",
          tasks: done,
          collapsible: true,
        });
      }
      return result;
    }

    if (view === "upcoming") {
      const buckets = new Map<string, Task[]>();
      for (const task of filtered) {
        if (!task.dueDate) continue;
        const key = dayKey(task.dueDate);
        const bucket = buckets.get(key) ?? [];
        bucket.push(task);
        buckets.set(key, bucket);
      }
      return [...buckets.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, items]) => ({
          key,
          title: formatDayTitle(new Date(items[0].dueDate as string)),
          tone: "accent" as const,
          tasks: items,
        }));
    }

    return [
      {
        key: view,
        title: VIEW_COPY[view as Exclude<BoardView, "list">]?.title ?? "Tasks",
        tasks: filtered,
        hideHeader: true,
      },
    ];
  }, [filtered, view]);

  const allTags = useMemo(
    () => Array.from(new Set((tasks ?? []).flatMap((task) => task.tags))).sort(),
    [tasks],
  );

  const openTasksCount = useMemo(
    () => (tasks ?? []).filter((task) => !task.deletedAt && task.status !== "done").length,
    [tasks],
  );

  const detailTask = (tasks ?? []).find((task) => task.id === detailId) ?? null;
  const doneTodayCount = (tasks ?? []).filter(
    (task) => task.completedAt && isToday(task.completedAt),
  ).length;

  const toggleTask = (task: Task) => {
    const completing = task.status !== "done";
    toggle.mutate(task);
    if (!completing) return;

    if (user?.settings.confetti !== false) celebrate();

    const goal = user?.settings.dailyGoal ?? 5;
    if (doneTodayCount + 1 === goal) {
      void bigCelebration();
      toast.success("Daily goal reached 🎉", {
        description: `${goal} tasks done. That's a strong day.`,
      });
    }
  };

  const favoriteTask = (task: Task) => {
    update.mutate({ id: task.id, patch: { favorite: !task.favorite } });
  };

  const deleteTask = (task: Task) => {
    remove.mutate(task);
    toast("Moved to trash", {
      description: task.title,
      action: {
        label: "Undo",
        onClick: () => bulk.mutate({ action: "restore", ids: [task.id] }),
      },
    });
  };

  const duplicateTask = (task: Task) => {
    create.mutate({
      title: `${task.title} (copy)`,
      listId: task.listId,
      notes: task.notes,
      priority: task.priority,
      dueDate: task.dueDate,
      tags: task.tags,
      subtasks: task.subtasks.map((subtask) => ({ ...subtask, id: uid(), done: false })),
    });
    toast.success("Task duplicated");
  };

  const restoreTask = (task: Task) => {
    bulk.mutate(
      { action: "restore", ids: [task.id] },
      {
        onSuccess: () =>
          toast.success("Task restored", { description: task.title }),
      },
    );
  };

  const purgeTask = (task: Task) => setPurgeIds([task.id]);

  const handleReorder = (ids: string[]) => {
    reorder.mutate(
      ids.map((id, index) => ({
        id,
        order: (index + 1) * 1024,
        ...(view === "list" && listId ? { listId } : {}),
      })),
    );
  };

  const toggleSelect = (id: string) => {
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const runBulk = (
    action: "complete" | "restore" | "delete" | "purge",
    idsArg?: string[],
  ) => {
    const ids = idsArg ?? [...selected];
    if (!ids.length) return;
    bulk.mutate(
      { action, ids },
      {
        onSuccess: () => {
          setSelected(new Set());
          setSelectMode(false);
          toast.success(
            action === "complete"
              ? "Tasks completed"
              : action === "restore"
                ? "Tasks restored"
                : action === "purge"
                  ? "Tasks deleted forever"
                  : "Tasks moved to trash",
          );
        },
      },
    );
  };

  const copy = view === "list" ? null : VIEW_COPY[view];
  const firstName = user?.name?.split(" ")[0] ?? "there";
  const Icon = copy?.icon ?? Inbox;

  const empty = getEmptyState(view, currentList);

  return (
    <div className="space-y-6">
      <header className="animate-rise">
        <p className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.18em] text-muted">
          {view === "today" ? (mounted ? longDate() : "Your day") : <><Icon className="size-3.5" /> Dayflow</>}
        </p>

        <h1 className="mt-1.5 font-display text-[1.9rem] font-bold leading-tight tracking-tight text-ink sm:text-[2.2rem]">
          {view === "today" ? (
            <>
              {mounted ? greeting() : "Hello"}, <span className="text-gradient">{firstName}</span>
            </>
          ) : view === "list" ? (
            <>
              {currentList?.emoji} {currentList?.name ?? "List"}
            </>
          ) : (
            copy?.title
          )}
        </h1>

        <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
          {view === "today" ? (
            doneTodayCount > 0 ? (
              <>
                <span className="font-semibold text-mint">{doneTodayCount} done</span> ·{" "}
                {openTasksCount} open. Keep the momentum.
              </>
            ) : (
              <>
                {openTasksCount > 0
                  ? `${openTasksCount} open ${openTasksCount === 1 ? "task" : "tasks"}. Start with the smallest one.`
                  : "A fresh canvas. Add one small thing to begin."}
              </>
            )
          ) : view === "list" ? (
            `${filtered.length} open ${filtered.length === 1 ? "task" : "tasks"} in this list.`
          ) : (
            copy?.subtitle
          )}
        </p>
      </header>

      {view !== "trash" && view !== "completed" ? (
        <TaskComposer
          key={`${view}-${listId ?? "inbox"}`}
          defaultListId={view === "list" ? listId ?? null : null}
        />
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[190px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search this view…"
            className="h-8 rounded-lg border-transparent bg-surface/70 pl-9 text-xs shadow-none focus:bg-surface"
          />
          {search ? (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 grid size-5 -translate-y-1/2 place-items-center rounded-md text-muted hover:bg-surface-muted hover:text-ink"
            >
              <X className="size-3" />
            </button>
          ) : null}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="sm" className="h-8 gap-1.5 text-xs">
              <Filter className="size-3.5" />
              {priority === "all" ? "Priority" : PRIORITY_META[priority].label}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuLabel>Priority</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => setPriority("all")}>
              <span className="size-2 rounded-full bg-line-strong" />
              Any priority
            </DropdownMenuItem>
            {PRIORITY_ORDER.map((value) => (
              <DropdownMenuItem key={value} onSelect={() => setPriority(value)}>
                <span className={cn("size-2 rounded-full", PRIORITY_META[value].dot)} />
                {PRIORITY_META[value].label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {allTags.length ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="sm" className="h-8 gap-1.5 text-xs">
                <Tag className="size-3.5" />
                {tag ? `#${tag}` : "Tags"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuLabel>Filter by tag</DropdownMenuLabel>
              <DropdownMenuItem onSelect={() => setTag(null)}>All tags</DropdownMenuItem>
              <DropdownMenuSeparator />
              {allTags.map((value) => (
                <DropdownMenuItem key={value} onSelect={() => setTag(value)}>
                  #{value}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}

        {view !== "completed" && view !== "trash" ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="sm" className="h-8 gap-1.5 text-xs">
                <ArrowDownUp className="size-3.5" />
                {SORT_OPTIONS.find((option) => option.value === sort)?.label}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuLabel>Sort by</DropdownMenuLabel>
              {SORT_OPTIONS.map((option) => (
                <DropdownMenuItem key={option.value} onSelect={() => setSort(option.value)}>
                  {option.label}
                  {sort === option.value ? <span className="ml-auto text-accent">•</span> : null}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}

        <Button
          variant={selectMode ? "soft" : "ghost"}
          size="sm"
          className="h-8 text-xs"
          onClick={() => {
            setSelectMode((value) => !value);
            setSelected(new Set());
          }}
        >
          {selectMode ? "Done" : "Select"}
        </Button>
      </div>

      {priority !== "all" || tag || search ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-2xs font-medium text-muted">Filters:</span>
          {priority !== "all" ? (
            <FilterChip label={`Priority: ${PRIORITY_META[priority].label}`} onClear={() => setPriority("all")} />
          ) : null}
          {tag ? <FilterChip label={`#${tag}`} onClear={() => setTag(null)} /> : null}
          {search ? <FilterChip label={`“${search}”`} onClear={() => setSearch("")} /> : null}
        </div>
      ) : null}

      <div
        className={cn(
          "grid gap-6",
          view === "today" && "xl:grid-cols-[minmax(0,1fr)_320px]",
        )}
      >
        <div className="min-w-0 space-y-6">
          {isLoading && !tasks ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-[62px] w-full rounded-2xl" />
              ))}
            </div>
          ) : groups.length ? (
            groups.map((group) => (
              <TaskGroup
                key={group.key}
                id={group.key}
                title={group.title}
                subtitle={group.subtitle}
                tone={group.tone}
                tasks={group.tasks}
                lists={lists ?? []}
                hideHeader={group.hideHeader}
                collapsible={group.collapsible}
                showList={view !== "list"}
                sortable={sort === "manual" && !selectMode && view !== "trash" && view !== "completed"}
                selectMode={selectMode}
                selectedIds={selected}
                onSelect={toggleSelect}
                onReorder={handleReorder}
                onOpen={(task) => setDetailId(task.id)}
                onToggle={toggleTask}
                onFavorite={favoriteTask}
                onDelete={deleteTask}
                onRestore={restoreTask}
                onPurge={purgeTask}
                onDuplicate={duplicateTask}
              />
            ))
          ) : (
            <EmptyState
              icon={empty.icon}
              title={empty.title}
              description={empty.description}
              action={
                view !== "completed" && view !== "trash" ? (
                  <Button size="sm" onClick={openNewTask}>
                    <Plus className="size-4" />
                    Add a task
                  </Button>
                ) : undefined
              }
              tone={view === "completed" ? "mint" : "accent"}
            />
          )}

          <p className="hidden items-center justify-center gap-2 pt-2 text-2xs text-muted/70 lg:flex">
            <span className="rounded border border-line px-1 py-0.5">N</span> new task
            <span className="mx-1 text-line-strong">·</span>
            <span className="rounded border border-line px-1 py-0.5">⌘K</span> search
          </p>
        </div>

        {view === "today" ? <TodayStats tasks={tasks ?? []} /> : null}
      </div>

      {selected.size > 0 ? (
        <div className="fixed bottom-24 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-2xl border border-line bg-surface/95 p-2 pl-3.5 shadow-pop backdrop-blur-xl lg:bottom-8">
          <span className="text-xs font-semibold text-ink">{selected.size} selected</span>
          <span className="mx-1 h-4 w-px bg-line" />
          {view === "trash" ? (
            <>
              <Button
                variant="secondary"
                size="sm"
                className="h-8"
                onClick={() => runBulk("restore")}
              >
                <RotateCcw className="size-3.5" />
                Restore
              </Button>
              <Button
                variant="danger"
                size="sm"
                className="h-8"
                onClick={() => setPurgeIds([...selected])}
              >
                <Trash2 className="size-3.5" />
                Delete forever
              </Button>
            </>
          ) : (
            <>
              {view !== "completed" ? (
                <Button
                  variant="secondary"
                  size="sm"
                  className="h-8"
                  onClick={() => runBulk("complete")}
                >
                  <CheckCircle2 className="size-3.5" />
                  Complete
                </Button>
              ) : null}
              <Button variant="danger" size="sm" className="h-8" onClick={() => runBulk("delete")}>
                <Trash2 className="size-3.5" />
                Trash
              </Button>
            </>
          )}
          <button
            type="button"
            onClick={() => setSelected(new Set())}
            aria-label="Clear selection"
            className="ml-0.5 grid size-7 place-items-center rounded-lg text-muted hover:bg-surface-muted hover:text-ink"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ) : null}

      <TaskDetail
        task={detailTask}
        open={Boolean(detailTask)}
        onOpenChange={(open) => {
          if (!open) setDetailId(null);
        }}
        lists={lists ?? []}
        onToggle={toggleTask}
      />

      <ConfirmDialog
        open={purgeIds !== null}
        onOpenChange={(open) => {
          if (!open) setPurgeIds(null);
        }}
        title="Delete forever?"
        description={
          purgeIds && purgeIds.length > 1
            ? `These ${purgeIds.length} tasks and their attachments will be permanently removed. This can't be undone.`
            : "This task and its attachments will be permanently removed. This can't be undone."
        }
        confirmLabel="Delete forever"
        onConfirm={() => {
          if (purgeIds) runBulk("purge", purgeIds);
          setPurgeIds(null);
        }}
      />

      {detailTask?.dueDate ? (
        <span className="sr-only">{describeDue(detailTask.dueDate).label}</span>
      ) : null}
    </div>
  );
}

function FilterChip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <button
      type="button"
      onClick={onClear}
      className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 text-2xs font-medium text-ink-soft transition-colors hover:border-line-strong"
    >
      {label}
      <X className="size-3 text-muted" />
    </button>
  );
}

function getEmptyState(view: BoardView, list: TaskList | null) {
  switch (view) {
    case "today":
      return {
        icon: Sun,
        title: "A beautifully clear day",
        description: "Nothing is due today. Add something small, or enjoy the breathing room.",
      };
    case "upcoming":
      return {
        icon: CalendarDays,
        title: "No plans yet",
        description: "Look ahead and schedule the few things that actually matter this week.",
      };
    case "all":
      return {
        icon: Inbox,
        title: "All clear",
        description: "Every task is done or gone. A rare and wonderful thing.",
      };
    case "favorites":
      return {
        icon: Star,
        title: "No favorites yet",
        description: "Star the tasks you keep coming back to and they'll live here.",
      };
    case "completed":
      return {
        icon: CheckCircle2,
        title: "Nothing completed yet",
        description: "Finish your first task and it'll show up here with a satisfying tick.",
      };
    case "trash":
      return {
        icon: Trash2,
        title: "Trash is empty",
        description: "Deleted tasks land here so you can undo mistakes before they're gone.",
      };
    default:
      return {
        icon: Inbox,
        title: list ? `${list.name} is all clear` : "This list is all clear",
        description: "Add a task to get this list moving.",
      };
  }
}
