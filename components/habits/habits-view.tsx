"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Flame, Leaf, Plus, Target, TrendingUp } from "lucide-react";
import { useCurrentUser } from "@/components/app/user-context";
import { useHabits, useHabitMutations } from "@/hooks/use-habits";
import {
  bestHabitStreak,
  habitTarget,
  habitWeekCount,
  habitsDoneToday,
} from "@/lib/habits";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { HabitCard } from "./habit-card";
import { HabitDialog } from "./habit-dialog";
import type { Habit } from "@/lib/types";

export function HabitsView() {
  const { user } = useCurrentUser();
  const weekStartsOn = user?.settings.weekStartsOn ?? 1;
  const { data: habits, isLoading } = useHabits();
  const { toggle, remove } = useHabitMutations();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Habit | undefined>(undefined);
  const [deleting, setDeleting] = useState<Habit | null>(null);

  const list = habits ?? [];

  const stats = useMemo(() => {
    const source = habits ?? [];
    const doneToday = habitsDoneToday(source);
    const best = bestHabitStreak(source);
    const weekDone = source.reduce((sum, habit) => sum + habitWeekCount(habit, weekStartsOn), 0);
    const weekTarget = source.reduce((sum, habit) => sum + habitTarget(habit), 0);
    const percent = weekTarget ? Math.min(100, Math.round((weekDone / weekTarget) * 100)) : 0;
    return { doneToday, best, weekDone, weekTarget, percent };
  }, [habits, weekStartsOn]);

  const openNew = () => {
    setEditing(undefined);
    setDialogOpen(true);
  };

  const openEdit = (habit: Habit) => {
    setEditing(habit);
    setDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <header className="animate-rise flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.18em] text-muted">
            <Leaf className="size-3.5" />
            Rituals
          </p>
          <h1 className="mt-1.5 font-display text-[1.9rem] font-bold leading-tight tracking-tight text-ink sm:text-[2.2rem]">
            Habits
          </h1>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
            The quiet repetitions that change everything. Check in, keep the streak alive.
          </p>
        </div>

        <Button size="sm" onClick={openNew} className="gap-1.5">
          <Plus className="size-4" />
          New habit
        </Button>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          icon={<CheckCircle2 className="size-4" />}
          tone="mint"
          label="Today"
          value={list.length ? `${stats.doneToday}/${list.length}` : "—"}
          hint={list.length ? "checked in" : "no habits yet"}
        />
        <StatCard
          icon={<Flame className="size-4" />}
          tone="orange"
          label="Best streak"
          value={stats.best > 0 ? `${stats.best}` : "0"}
          hint={stats.best === 1 ? "day in a row" : "days in a row"}
        />
        <StatCard
          icon={<Target className="size-4" />}
          tone="accent"
          label="This week"
          value={`${stats.percent}%`}
          hint={stats.weekTarget ? `${stats.weekDone} of ${stats.weekTarget} check-ins` : "set a target"}
        />
      </div>

      {isLoading && !habits ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-[190px] rounded-3xl" />
          ))}
        </div>
      ) : list.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              weekStartsOn={weekStartsOn}
              onToggle={(date) => toggle.mutate({ id: habit.id, date })}
              onEdit={() => openEdit(habit)}
              onDelete={() => setDeleting(habit)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Leaf}
          title="Plant your first habit"
          description="Start embarrassingly small. Two minutes a day is enough to begin."
          action={
            <Button size="sm" onClick={openNew}>
              <Plus className="size-4" />
              Create a habit
            </Button>
          }
        />
      )}

      {list.length ? (
        <div className="relative overflow-hidden rounded-3xl border border-line bg-[linear-gradient(135deg,var(--mint-soft),transparent_65%)] p-5">
          <TrendingUp className="size-4 text-mint" />
          <p className="mt-2 text-sm font-medium leading-relaxed text-ink">
            {stats.percent >= 80
              ? "You're showing up almost every day. That's how identity changes."
              : stats.percent >= 40
                ? "Consistency is building. One check-in is enough to keep it going."
                : "A fresh start is a real start. Pick the easiest habit and do it today."}
          </p>
        </div>
      ) : null}

      <HabitDialog open={dialogOpen} onOpenChange={setDialogOpen} habit={editing} />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Delete this habit?"
        description={
          deleting
            ? `“${deleting.name}” and its check-in history will be removed. This can't be undone.`
            : "This habit and its check-in history will be removed. This can't be undone."
        }
        confirmLabel="Delete habit"
        onConfirm={() => {
          if (deleting) remove.mutate(deleting);
          setDeleting(null);
        }}
      />
    </div>
  );
}

function StatCard({
  icon,
  tone,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  tone: "mint" | "orange" | "accent";
  label: string;
  value: string;
  hint: string;
}) {
  const toneClass =
    tone === "mint"
      ? "bg-mint-soft text-mint"
      : tone === "orange"
        ? "bg-orange/12 text-orange"
        : "bg-accent-soft text-accent";

  return (
    <div className="rounded-3xl border border-line bg-surface p-4 shadow-soft">
      <div className="flex items-center gap-2">
        <span className={`grid size-7 place-items-center rounded-lg ${toneClass}`}>{icon}</span>
        <span className="text-2xs font-semibold uppercase tracking-[0.12em] text-muted">
          {label}
        </span>
      </div>
      <p className="mt-2 font-display text-2xl font-bold tabular text-ink">{value}</p>
      <p className="mt-0.5 text-2xs text-muted">{hint}</p>
    </div>
  );
}
