"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  ClipboardList,
  Clock,
  Copy,
  Loader2,
  Plus,
  RotateCcw,
  Star,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { cn, uid } from "@/lib/utils";
import { ENERGY_OPTIONS, ESTIMATE_OPTIONS } from "@/lib/constants";
import { useTaskMutations } from "@/hooks/use-task-mutations";
import { Checkbox } from "@/components/ui/checkbox";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Segmented } from "@/components/ui/segmented";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Textarea } from "@/components/ui/textarea";
import { DuePicker, ListPicker, PriorityPicker } from "./pickers";
import { TagInput } from "./tag-input";
import { Attachments } from "./attachments";
import type { Attachment, Subtask, Task, TaskList, TaskPatch, TaskStatus } from "@/lib/types";

function Section({
  icon,
  title,
  count,
  action,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  count?: number;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-2.5">
      <div className="flex items-center gap-2">
        <span className="text-muted">{icon}</span>
        <h3 className="text-2xs font-semibold uppercase tracking-[0.14em] text-muted">
          {title}
          {typeof count === "number" ? ` · ${count}` : ""}
        </h3>
        {action ? <div className="ml-auto">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}

export function TaskDetail({
  task,
  open,
  onOpenChange,
  lists,
  onToggle,
}: {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lists: TaskList[];
  onToggle: (task: Task) => void;
}) {
  const { update, remove, create, bulk, purge } = useTaskMutations();
  const mutate = update.mutate;

  const [confirmPurge, setConfirmPurge] = useState(false);

  const [title, setTitle] = useState(task?.title ?? "");
  const [notes, setNotes] = useState(task?.notes ?? "");
  const [subtasks, setSubtasks] = useState<Subtask[]>(task?.subtasks ?? []);
  const [newSubtask, setNewSubtask] = useState("");
  const [saved, setSaved] = useState<"idle" | "saving" | "saved">("idle");

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<TaskPatch>({});
  const activeId = useRef<string | null>(null);

  useEffect(() => {
    if (!task) return;
    if (task.id === activeId.current) return;
    activeId.current = task.id;
    pending.current = {};
    if (timer.current) clearTimeout(timer.current);
    setTitle(task.title);
    setNotes(task.notes);
    setSubtasks(task.subtasks);
    setSaved("idle");
  }, [task]);

  const flush = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    const id = activeId.current;
    if (!id) return;
    const patch = pending.current;
    if (!Object.keys(patch).length) return;
    pending.current = {};
    setSaved("saving");
    mutate(
      { id, patch },
      {
        onSuccess: () => {
          setSaved("saved");
          window.setTimeout(() => setSaved("idle"), 1400);
        },
        onError: () => setSaved("idle"),
      },
    );
  }, [mutate]);

  const queue = useCallback(
    (patch: TaskPatch, delay = 500) => {
      pending.current = { ...pending.current, ...patch };
      setSaved("saving");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(flush, delay);
    },
    [flush],
  );

  const saveNow = useCallback(
    (patch: TaskPatch) => {
      pending.current = { ...pending.current, ...patch };
      flush();
    },
    [flush],
  );

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
      flush();
    };
  }, [flush]);

  if (!task) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent>
          <SheetTitle className="sr-only">Task details</SheetTitle>
        </SheetContent>
      </Sheet>
    );
  }

  const done = task.status === "done";
  const doneCount = subtasks.filter((item) => item.done).length;
  const progress = subtasks.length ? Math.round((doneCount / subtasks.length) * 100) : 0;
  const currentList = lists.find((list) => list.id === task.listId);

  const setStatus = (status: TaskStatus) => {
    saveNow({
      status,
      completedAt: status === "done" ? new Date().toISOString() : null,
    });
  };

  const addSubtask = () => {
    const value = newSubtask.trim();
    if (!value) return;
    const next = [...subtasks, { id: uid(), title: value, done: false }];
    setSubtasks(next);
    setNewSubtask("");
    saveNow({ subtasks: next });
  };

  const toggleSubtask = (id: string) => {
    const next = subtasks.map((item) =>
      item.id === id ? { ...item, done: !item.done } : item,
    );
    setSubtasks(next);
    saveNow({ subtasks: next });
  };

  const deleteSubtask = (id: string) => {
    const next = subtasks.filter((item) => item.id !== id);
    setSubtasks(next);
    saveNow({ subtasks: next });
  };

  const duplicate = async () => {
    await create.mutateAsync({
      title: `${task.title} (copy)`,
      listId: task.listId,
      notes: task.notes,
      priority: task.priority,
      dueDate: task.dueDate,
      estimate: task.estimate,
      energy: task.energy,
      tags: task.tags,
      subtasks: subtasks.map((item) => ({ ...item, id: uid(), done: false })),
    });
    toast.success("Task duplicated");
  };

  const destroy = () => {
    remove.mutate(task, {
      onSuccess: () => {
        toast("Task moved to trash", { description: task.title });
        onOpenChange(false);
      },
    });
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(value) => {
        if (!value) flush();
        onOpenChange(value);
      }}
    >
      <SheetContent className="max-w-[560px]">
        <SheetTitle className="sr-only">Task details</SheetTitle>
        <SheetDescription className="sr-only">
          Edit the task, add subtasks, notes, tags and attachments. Changes save automatically.
        </SheetDescription>

        <div className="flex flex-col h-full">
          <header className="flex shrink-0 items-center gap-2.5 border-b border-line px-5 py-3">
            <Checkbox checked={done} onChange={() => onToggle(task)} />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-xs font-medium text-ink-soft">
                {currentList ? `${currentList.emoji} ${currentList.name}` : "Inbox"}
              </p>
              <p className="text-[10px] uppercase tracking-[0.12em] text-muted">
                {done ? "Completed" : task.status === "in_progress" ? "In progress" : "To do"}
              </p>
            </div>

            <div className="ml-auto flex items-center gap-1 pr-8">
              <span
                className={cn(
                  "mr-1 hidden items-center gap-1 text-2xs sm:flex",
                  saved === "saving" ? "text-muted" : saved === "saved" ? "text-mint" : "text-muted/70",
                )}
              >
                {saved === "saving" ? (
                  <>
                    <Loader2 className="size-3 animate-spin" /> Saving
                  </>
                ) : saved === "saved" ? (
                  <>
                    <Check className="size-3" /> Saved
                  </>
                ) : (
                  "Autosaves"
                )}
              </span>

              <button
                type="button"
                onClick={() => saveNow({ favorite: !task.favorite })}
                aria-label="Toggle favorite"
                className={cn(
                  "grid size-8 place-items-center rounded-lg transition-colors hover:bg-surface-muted",
                  task.favorite ? "text-warning" : "text-muted hover:text-ink",
                )}
              >
                <Star className={cn("size-4", task.favorite && "fill-warning")} />
              </button>

              <button
                type="button"
                onClick={duplicate}
                aria-label="Duplicate task"
                className="grid size-8 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-ink"
              >
                <Copy className="size-4" />
              </button>
            </div>
          </header>

          <div className="flex-1 space-y-7 overflow-y-auto px-5 py-5 scrollbar-thin">
            <textarea
              value={title}
              rows={2}
              maxLength={240}
              onChange={(event) => {
                setTitle(event.target.value);
                queue({ title: event.target.value }, 600);
              }}
              onBlur={() => {
                const value = title.trim();
                if (!value) {
                  setTitle(task.title);
                  saveNow({ title: task.title });
                  return;
                }
                if (value !== task.title) saveNow({ title: value });
              }}
              className="w-full resize-none bg-transparent font-display text-[1.35rem] font-semibold leading-snug tracking-tight text-ink outline-none placeholder:text-muted/60"
              placeholder="Task title"
            />

            <div className="flex flex-wrap items-center gap-2">
              <PriorityPicker
                value={task.priority}
                onChange={(priority) => saveNow({ priority })}
              />
              <DuePicker value={task.dueDate} onChange={(dueDate) => saveNow({ dueDate })} />
              <ListPicker
                value={task.listId}
                lists={lists}
                onChange={(listId) => saveNow({ listId })}
              />
            </div>

            <Segmented
              value={task.status}
              onChange={(status) => setStatus(status as TaskStatus)}
              className="w-full [&>button]:flex-1"
              options={[
                { value: "todo", label: "To do" },
                { value: "in_progress", label: "Doing" },
                { value: "done", label: "Done" },
              ]}
            />

            <Section icon={<Clock className="size-3.5" />} title="Effort & energy">
              <div className="space-y-3 rounded-2xl border border-line bg-surface/60 p-3">
                <div>
                  <div className="mb-1.5 flex items-baseline justify-between">
                    <p className="text-2xs font-medium text-muted">Estimate</p>
                    <p className="text-2xs tabular text-muted">{task.estimate} min</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ESTIMATE_OPTIONS.map((minutes) => (
                      <button
                        key={minutes}
                        type="button"
                        onClick={() => saveNow({ estimate: minutes })}
                        aria-pressed={task.estimate === minutes}
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-2xs font-semibold tabular transition-colors",
                          task.estimate === minutes
                            ? "border-accent/50 bg-accent-soft text-accent"
                            : "border-line text-muted hover:border-line-strong hover:text-ink",
                        )}
                      >
                        {minutes}m
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-line pt-3">
                  <p className="mb-1.5 text-2xs font-medium text-muted">Energy it asks for</p>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {ENERGY_OPTIONS.map((option) => {
                      const active = task.energy === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => saveNow({ energy: option.value })}
                          aria-pressed={active}
                          title={option.description}
                          className={cn(
                            "flex items-center justify-center gap-1.5 rounded-xl border px-1.5 py-1.5 text-2xs font-semibold transition-colors",
                            active
                              ? "border-accent/40 bg-accent-soft text-accent"
                              : "border-line text-muted hover:border-line-strong hover:text-ink",
                          )}
                        >
                          <span className={cn("size-1.5 shrink-0 rounded-full", option.bar)} />
                          {option.short}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </Section>

            <Section icon={<ClipboardList className="size-3.5" />} title="Notes">
              <Textarea
                value={notes}
                rows={4}
                placeholder="Add context, links, or the next physical action…"
                onChange={(event) => {
                  setNotes(event.target.value);
                  queue({ notes: event.target.value }, 700);
                }}
                onBlur={() => {
                  if (notes !== task.notes) saveNow({ notes });
                }}
                className="bg-surface/60"
              />
            </Section>

            <Section
              icon={<ClipboardList className="size-3.5" />}
              title="Subtasks"
              count={subtasks.length}
            >
              {subtasks.length ? (
                <div className="mb-2 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted">
                      <div
                        className="h-full rounded-full bg-[linear-gradient(90deg,var(--accent),var(--pink))] transition-[width] duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <span className="tabular text-2xs text-muted">{progress}%</span>
                  </div>

                  <div className="space-y-0.5">
                    {subtasks.map((subtask) => (
                      <div
                        key={subtask.id}
                        className="group flex items-center gap-2.5 rounded-lg px-1.5 py-1.5 transition-colors hover:bg-surface-muted"
                      >
                        <Checkbox
                          checked={subtask.done}
                          onChange={() => toggleSubtask(subtask.id)}
                          className="size-4.5"
                        />
                        <span
                          className={cn(
                            "flex-1 text-sm",
                            subtask.done ? "text-muted line-through" : "text-ink-soft",
                          )}
                        >
                          {subtask.title}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteSubtask(subtask.id)}
                          aria-label="Delete subtask"
                          className="grid size-6 place-items-center rounded-md text-muted opacity-0 transition-opacity hover:bg-danger-soft hover:text-danger group-hover:opacity-100"
                        >
                          <X className="size-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3">
                <Plus className="size-3.5 text-muted" />
                <input
                  value={newSubtask}
                  maxLength={200}
                  placeholder="Add a step and press Enter"
                  onChange={(event) => setNewSubtask(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addSubtask();
                    }
                  }}
                  className="h-10 w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted/70"
                />
              </div>
            </Section>

            <Section icon={<Tag className="size-3.5" />} title="Tags">
              <TagInput
                value={task.tags}
                onChange={(tags) => saveNow({ tags })}
              />
            </Section>

            <Section icon={<ClipboardList className="size-3.5" />} title="Attachments">
              <Attachments
                task={task}
                onPatch={(attachments: Attachment[]) => saveNow({ attachments })}
              />
            </Section>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-4 text-2xs text-muted">
              <span>Created {new Date(task.createdAt).toLocaleDateString()}</span>
              <span>Updated {new Date(task.updatedAt).toLocaleString()}</span>
            </div>
          </div>

          <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-line px-5 py-3">
            {task.deletedAt ? (
              <Button
                variant="ghost"
                size="sm"
                className="text-mint hover:bg-mint-soft"
                onClick={() =>
                  bulk.mutate(
                    { action: "restore", ids: [task.id] },
                    {
                      onSuccess: () => {
                        toast.success("Task restored", { description: task.title });
                        onOpenChange(false);
                      },
                    },
                  )
                }
              >
                <RotateCcw className="size-4" />
                Restore task
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                className="text-danger hover:bg-danger-soft"
                onClick={destroy}
              >
                <Trash2 className="size-4" />
                Move to trash
              </Button>
            )}

            <div className="flex items-center gap-2">
              {task.deletedAt ? (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setConfirmPurge(true)}
                >
                  <Trash2 className="size-4" />
                  Delete forever
                </Button>
              ) : null}
              <Button size="sm" variant="secondary" onClick={() => onOpenChange(false)}>
                Done
              </Button>
            </div>
          </footer>
        </div>
      </SheetContent>

      <ConfirmDialog
        open={confirmPurge}
        onOpenChange={setConfirmPurge}
        title="Delete forever?"
        description="This task and its attachments will be permanently removed. This can't be undone."
        confirmLabel="Delete forever"
        onConfirm={() => {
          purge.mutate(task, {
            onSuccess: () => {
              toast.success("Task deleted forever");
              onOpenChange(false);
            },
          });
        }}
      />
    </Sheet>
  );
}
