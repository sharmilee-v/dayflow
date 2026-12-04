"use client";

import { format } from "date-fns";
import { Check, Flame, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { cn, dayKey } from "@/lib/utils";
import { currentWeek, habitDayState, habitStreak, habitTarget, habitWeekCount } from "@/lib/habits";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Habit } from "@/lib/types";

export function HabitCard({
  habit,
  weekStartsOn,
  onToggle,
  onEdit,
  onDelete,
}: {
  habit: Habit;
  weekStartsOn: 0 | 1;
  onToggle: (date: string) => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const week = currentWeek(weekStartsOn);
  const doneThisWeek = habitWeekCount(habit, weekStartsOn);
  const target = habitTarget(habit);
  const streak = habitStreak(habit);
  const percent = Math.min(100, Math.round((doneThisWeek / Math.max(1, target)) * 100));

  return (
    <article className="group relative flex flex-col rounded-3xl border border-line bg-surface p-4 shadow-soft transition-all duration-200 hover:border-line-strong hover:shadow-lift sm:p-5">
      <div className="flex items-start gap-3">
        <span
          className="grid size-11 shrink-0 place-items-center rounded-2xl border border-line text-xl"
          style={{ backgroundColor: `${habit.color}1f` }}
        >
          {habit.emoji}
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-ink">{habit.name}</h3>
          <p className="mt-0.5 text-2xs text-muted">
            {habit.cadence === "weekdays" ? "Weekdays" : "Every day"} · {doneThisWeek}/{target} this
            week
          </p>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={`Options for ${habit.name}`}
              className="grid size-7 shrink-0 place-items-center rounded-lg text-muted opacity-60 transition-all hover:bg-surface-muted hover:text-ink focus-visible:opacity-100 group-hover:opacity-100"
            >
              <MoreHorizontal className="size-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-40">
            <DropdownMenuItem onSelect={onEdit}>
              <Pencil className="size-4 text-muted" />
              Edit habit
            </DropdownMenuItem>
            <DropdownMenuItem tone="danger" onSelect={onDelete}>
              <Trash2 className="size-4" />
              Delete habit
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-2xs font-semibold",
            streak > 0 ? "bg-orange/12 text-orange" : "bg-surface-muted text-muted",
          )}
        >
          <Flame className="size-3" />
          {streak > 0 ? `${streak} day${streak === 1 ? "" : "s"}` : "Start today"}
        </span>
        {streak >= 7 ? (
          <span className="rounded-full bg-mint-soft px-2 py-0.5 text-2xs font-semibold text-mint">
            On fire
          </span>
        ) : null}
      </div>

      <div className="mt-4 flex gap-1">
        {week.map((day) => {
          const state = habitDayState(habit, day);
          const key = dayKey(day);
          const isToday = key === dayKey(new Date());
          return (
            <button
              key={key}
              type="button"
              disabled={state === "future"}
              onClick={() => onToggle(key)}
              aria-label={`${format(day, "EEEE")} check-in`}
              aria-pressed={state === "done"}
              className={cn(
                "group/day flex flex-1 flex-col items-center gap-1 rounded-xl py-1.5 transition-colors",
                state === "future" && "cursor-not-allowed opacity-40",
                state !== "future" && state !== "done" && "hover:bg-surface-muted",
                isToday && "bg-surface-muted/60",
              )}
            >
              <span
                className={cn(
                  "text-[10px] font-medium",
                  state === "done" ? "text-ink" : "text-muted",
                )}
              >
                {format(day, "EEEEE")}
              </span>
              <span
                className={cn(
                  "grid size-6 place-items-center rounded-full border-2 transition-all duration-200",
                  state === "done"
                    ? "border-transparent text-white"
                    : state === "rest"
                      ? "border-dashed border-line-strong text-transparent"
                      : "border-line-strong text-transparent group-hover/day:border-accent group-hover/day:bg-accent-soft",
                )}
                style={state === "done" ? { backgroundColor: habit.color } : undefined}
              >
                <Check className="size-3" strokeWidth={3.5} />
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-muted">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${percent}%`,
            background: `linear-gradient(90deg, ${habit.color}, var(--pink))`,
          }}
        />
      </div>
    </article>
  );
}
