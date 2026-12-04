"use client";

import { useState } from "react";
import {
  CalendarClock,
  Copy,
  GripVertical,
  ListTree,
  MoreHorizontal,
  Paperclip,
  RotateCcw,
  Star,
  Trash2,
  PencilLine,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { describeDue } from "@/lib/date";
import { PRIORITY_META } from "@/lib/constants";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip } from "@/components/ui/tooltip";
import type { Task, TaskList } from "@/lib/types";

export interface TaskItemProps {
  task: Task;
  list?: TaskList;
  showList?: boolean;
  onOpen: () => void;
  onToggle: () => void;
  onFavorite: () => void;
  onDelete: () => void;
  onRestore?: () => void;
  onPurge?: () => void;
  onDuplicate?: () => void;
  dragHandleProps?: React.HTMLAttributes<HTMLButtonElement>;
  dragging?: boolean;
  selectMode?: boolean;
  selected?: boolean;
  onSelect?: () => void;
}

export function TaskItem({
  task,
  list,
  showList = false,
  onOpen,
  onToggle,
  onFavorite,
  onDelete,
  onRestore,
  onPurge,
  onDuplicate,
  dragHandleProps,
  dragging,
  selectMode,
  selected,
  onSelect,
}: TaskItemProps) {
  const [hovered, setHovered] = useState(false);
  const done = task.status === "done";
  const due = task.dueDate ? describeDue(task.dueDate, done) : null;
  const meta = PRIORITY_META[task.priority];
  const subtaskTotal = task.subtasks.length;
  const subtaskDone = task.subtasks.filter((subtask) => subtask.done).length;

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "group/task relative flex items-start gap-2.5 rounded-2xl border border-transparent bg-surface/55 py-3 pl-3 pr-2 transition-[border-color,background-color,box-shadow,transform] duration-200",
        "hover:border-line hover:bg-surface hover:shadow-soft",
        dragging && "z-20 rotate-[0.6deg] border-accent/40 bg-surface shadow-lift",
        selected && "border-accent/40 bg-accent-soft/60",
      )}
    >
      <span
        className={cn(
          "absolute left-0 top-3 bottom-3 w-[3px] rounded-full transition-opacity",
          meta.bar,
          done ? "opacity-30" : "opacity-80",
        )}
      />

      {dragHandleProps ? (
        <button
          type="button"
          aria-label="Drag to reorder"
          {...dragHandleProps}
          className={cn(
            "mt-0.5 hidden size-5 shrink-0 cursor-grab touch-none items-center justify-center rounded text-muted/60 opacity-0 transition-opacity hover:text-ink active:cursor-grabbing lg:flex",
            hovered && "opacity-100",
          )}
        >
          <GripVertical className="size-3.5" />
        </button>
      ) : null}

      {task.deletedAt ? (
        <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-surface-muted text-muted">
          <Trash2 className="size-3" />
        </span>
      ) : selectMode ? (
        <button
          type="button"
          onClick={onSelect}
          aria-pressed={selected}
          aria-label={selected ? "Deselect task" : "Select task"}
          className={cn(
            "mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border-2 transition-all",
            selected
              ? "border-accent bg-accent text-white"
              : "border-line-strong text-transparent hover:border-accent",
          )}
        >
          <svg viewBox="0 0 12 12" className="size-3" fill="none" aria-hidden>
            <path d="M2 6.5 4.5 9 10 3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      ) : (
        <Checkbox checked={done} onChange={onToggle} className="mt-0.5" />
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-1.5">
          <button
            type="button"
            onClick={selectMode ? onSelect : onOpen}
            className="min-w-0 flex-1 text-left"
          >
            <p
              className={cn(
                "truncate text-[13.5px] font-medium leading-6 transition-colors",
                done ? "text-muted line-through decoration-muted/50" : "text-ink",
              )}
            >
              {task.title}
            </p>
          </button>

          {task.favorite ? (
            <Star className="mt-1 size-3.5 shrink-0 fill-warning text-warning" />
          ) : null}

          <div
            className={cn(
              "flex shrink-0 items-center gap-0.5 transition-opacity",
              hovered || task.deletedAt ? "opacity-100" : "opacity-0",
              "max-lg:opacity-100 lg:max-xl:opacity-100",
            )}
          >
            {task.deletedAt ? (
              <>
                <Tooltip content="Restore task">
                  <button
                    type="button"
                    onClick={onRestore}
                    disabled={!onRestore}
                    aria-label="Restore task"
                    className="grid size-7 place-items-center rounded-lg text-muted transition-colors hover:bg-mint-soft hover:text-mint disabled:opacity-40"
                  >
                    <RotateCcw className="size-3.5" />
                  </button>
                </Tooltip>
                <Tooltip content="Delete forever">
                  <button
                    type="button"
                    onClick={onPurge}
                    disabled={!onPurge}
                    aria-label="Delete forever"
                    className="grid size-7 place-items-center rounded-lg text-muted transition-colors hover:bg-danger-soft hover:text-danger disabled:opacity-40"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </Tooltip>
              </>
            ) : (
              <Tooltip content={task.favorite ? "Remove from favorites" : "Add to favorites"}>
                <button
                  type="button"
                  onClick={onFavorite}
                  aria-label="Toggle favorite"
                  className={cn(
                    "grid size-7 place-items-center rounded-lg transition-colors hover:bg-surface-muted",
                    task.favorite ? "text-warning" : "text-muted hover:text-ink",
                  )}
                >
                  <Star className={cn("size-3.5", task.favorite && "fill-warning")} />
                </button>
              </Tooltip>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Task options"
                  className="grid size-7 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-ink"
                >
                  <MoreHorizontal className="size-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onSelect={onOpen}>
                  <PencilLine className="size-4 text-muted" />
                  Open details
                </DropdownMenuItem>
                {onDuplicate ? (
                  <DropdownMenuItem onSelect={onDuplicate}>
                    <Copy className="size-4 text-muted" />
                    Duplicate
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuSeparator />
                {task.deletedAt ? (
                  <>
                    <DropdownMenuItem onSelect={onRestore} disabled={!onRestore}>
                      <RotateCcw className="size-4 text-muted" />
                      Restore task
                    </DropdownMenuItem>
                    <DropdownMenuItem tone="danger" onSelect={onPurge} disabled={!onPurge}>
                      <Trash2 className="size-4" />
                      Delete forever
                    </DropdownMenuItem>
                  </>
                ) : (
                  <DropdownMenuItem tone="danger" onSelect={onDelete}>
                    <Trash2 className="size-4" />
                    Move to trash
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {task.notes ? (
          <p className="mt-0.5 line-clamp-1 pr-2 text-xs leading-5 text-muted/85">
            {task.notes}
          </p>
        ) : null}

        {(due || showList || subtaskTotal > 0 || task.attachments.length > 0 || task.tags.length > 0) && (
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-muted">
            {due ? (
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium",
                  due.overdue
                    ? "bg-danger-soft text-danger"
                    : due.isToday
                      ? "bg-accent-soft text-accent"
                      : "text-muted",
                )}
              >
                <CalendarClock className="size-3" />
                {due.label}
              </span>
            ) : null}

            {showList && list ? (
              <span className="inline-flex items-center gap-1">
                <span className="text-[11px] leading-none">{list.emoji}</span>
                {list.name}
              </span>
            ) : null}

            {subtaskTotal > 0 ? (
              <span className="inline-flex items-center gap-1">
                <ListTree className="size-3" />
                {subtaskDone}/{subtaskTotal}
              </span>
            ) : null}

            {task.attachments.length > 0 ? (
              <span className="inline-flex items-center gap-1">
                <Paperclip className="size-3" />
                {task.attachments.length}
              </span>
            ) : null}

            {task.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-line bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium text-muted"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
