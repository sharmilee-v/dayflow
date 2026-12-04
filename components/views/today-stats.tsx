"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowUpRight, Flame, Gauge, Moon, Sparkles, Target, TrendingUp } from "lucide-react";
import { ProgressRing } from "@/components/ui/progress-ring";
import { useCurrentUser } from "@/components/app/user-context";
import { completedToday, computeStreak, dueToday, overdueTasks, weeklySeries } from "@/lib/stats";
import { realityCheck } from "@/lib/insights";
import { formatMinutes } from "@/lib/date";
import { cn } from "@/lib/utils";
import type { Task } from "@/lib/types";

export function TodayStats({ tasks }: { tasks: Task[] }) {
  const { user } = useCurrentUser();
  const goal = user?.settings.dailyGoal ?? 5;
  const capacity = user?.settings.capacityMinutes ?? 240;

  const stats = useMemo(() => {
    const completed = completedToday(tasks).length;
    const streak = computeStreak(tasks);
    const week = weeklySeries(tasks, 7);
    const todayOpen = dueToday(tasks).length;
    const overdue = overdueTasks(tasks).length;
    const max = Math.max(1, ...week.map((day) => day.count));
    return { completed, streak, week, todayOpen, overdue, max };
  }, [tasks]);

  const reality = useMemo(() => realityCheck(tasks, capacity), [tasks, capacity]);

  const percent = Math.min(100, Math.round((stats.completed / goal) * 100));
  const hitGoal = stats.completed >= goal;

  return (
    <aside className="space-y-4">
      <div className="relative overflow-hidden rounded-3xl border border-line bg-surface p-5 shadow-soft">
        <div className="pointer-events-none absolute -right-16 -top-16 size-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-ink">Daily goal</h3>
          <span className="grid size-7 place-items-center rounded-lg bg-accent-soft text-accent">
            <Target className="size-4" />
          </span>
        </div>

        <div className="mt-4 flex items-center gap-5">
          <ProgressRing value={percent} size={104} stroke={9}>
            <div className="text-center leading-none">
              <p className="font-display text-2xl font-bold tabular text-ink">{stats.completed}</p>
              <p className="mt-0.5 text-2xs text-muted">of {goal}</p>
            </div>
          </ProgressRing>

          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-sm font-medium text-ink">
              {hitGoal ? "Goal smashed 🎉" : `${Math.max(0, goal - stats.completed)} to go`}
            </p>
            <p className="text-xs leading-relaxed text-muted">
              {hitGoal
                ? "You showed up. Everything from here is a bonus."
                : "Close the day strong — one small task at a time."}
            </p>
            <div className="flex items-center gap-1 pt-1 text-2xs font-medium text-mint">
              <TrendingUp className="size-3" />
              {stats.week.reduce((sum, day) => sum + day.count, 0)} this week
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-line bg-surface p-4 shadow-soft">
          <div className="flex items-center gap-1.5 text-orange">
            <Flame className="size-4" />
            <span className="text-2xs font-semibold uppercase tracking-[0.12em]">Streak</span>
          </div>
          <p className="mt-2 font-display text-2xl font-bold tabular text-ink">
            {stats.streak}
            <span className="ml-1 text-xs font-medium text-muted">
              {stats.streak === 1 ? "day" : "days"}
            </span>
          </p>
          <p className="mt-0.5 text-2xs text-muted">
            {stats.streak > 0 ? "Keep the fire alive" : "Finish one to start"}
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-4 shadow-soft">
          <div className="flex items-center gap-1.5 text-accent">
            <ArrowUpRight className="size-4" />
            <span className="text-2xs font-semibold uppercase tracking-[0.12em]">Open</span>
          </div>
          <p className="mt-2 font-display text-2xl font-bold tabular text-ink">{stats.todayOpen}</p>
          <p className="mt-0.5 text-2xs text-muted">
            {stats.overdue > 0 ? `${stats.overdue} overdue` : "Nothing overdue"}
          </p>
        </div>
      </div>

      <div className="rounded-3xl border border-line bg-surface p-5 shadow-soft">
        <div className="flex items-baseline justify-between">
          <h3 className="text-sm font-semibold text-ink">Last 7 days</h3>
          <span className="text-2xs text-muted">completed</span>
        </div>

        <div className="mt-4 flex items-end justify-between gap-1.5">
          {stats.week.map((day, index) => {
            const height = day.count === 0 ? 4 : Math.max(8, Math.round((day.count / stats.max) * 80));
            const isToday = index === stats.week.length - 1;
            return (
              <div key={day.key} className="group flex flex-1 flex-col items-center gap-1.5">
                <div
                  className="flex h-20 w-full items-end"
                  title={`${day.count} completed`}
                >
                  <div
                    className={cn(
                      "w-full rounded-md transition-all duration-500",
                      isToday
                        ? "bg-[linear-gradient(180deg,var(--pink),var(--accent))]"
                        : "bg-accent/25 group-hover:bg-accent/40",
                    )}
                    style={{ height: `${height}px` }}
                  />
                </div>
                <span
                  className={cn(
                    "text-[10px]",
                    isToday ? "font-semibold text-ink" : "text-muted",
                  )}
                >
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-3xl border border-line bg-surface p-5 shadow-soft">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-lg bg-accent-soft text-accent">
              <Gauge className="size-4" />
            </span>
            <h3 className="text-sm font-semibold text-ink">Today&apos;s reality</h3>
          </div>
          <Link
            href="/plan"
            className="text-2xs font-semibold text-accent transition-colors hover:text-accent-strong"
          >
            Plan
          </Link>
        </div>

        <p className="mt-3 text-xs text-muted">
          <span className="font-semibold tabular text-ink">{formatMinutes(reality.estimate)}</span>{" "}
          planned of {formatMinutes(reality.capacity)} capacity
          {reality.remaining < 0 ? (
            <span className="font-semibold text-danger">
              {" "}
              · {formatMinutes(Math.abs(reality.remaining))} over
            </span>
          ) : null}
        </p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-muted">
          <div
            className="h-full rounded-full bg-[linear-gradient(90deg,var(--accent),var(--pink))] transition-all duration-500"
            style={{ width: `${Math.min(100, Math.max(2, reality.percent))}%` }}
          />
        </div>

        <div className="mt-3 flex items-center gap-3 border-t border-line pt-3">
          <Link
            href="/plan#what-if"
            className="inline-flex items-center gap-1 text-2xs font-semibold text-muted transition-colors hover:text-ink"
          >
            What if?
            <ArrowUpRight className="size-3" />
          </Link>
          <Link
            href="/replay"
            className="inline-flex items-center gap-1 text-2xs font-semibold text-muted transition-colors hover:text-ink"
          >
            <Moon className="size-3" />
            Replay day
          </Link>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-3xl border border-line bg-[linear-gradient(140deg,var(--accent-soft),transparent_65%)] p-5">
        <Sparkles className="size-4 text-accent" />
        <p className="mt-2 text-sm font-medium leading-relaxed text-ink">
          “The secret of getting ahead is getting started.”
        </p>
        <p className="mt-1 text-2xs text-muted">— Mark Twain</p>
      </div>
    </aside>
  );
}
