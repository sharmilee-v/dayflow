"use client";

import { useMemo, useState } from "react";
import { ArrowRight, CalendarPlus, Check, Loader2, MoveRight, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useTaskMutations } from "@/hooks/use-task-mutations";
import { useCurrentUser } from "@/components/app/user-context";
import { formatMinutes } from "@/lib/date";
import { whatIf } from "@/lib/insights";
import { cn, startOfDay } from "@/lib/utils";
import { PRIORITY_META } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { Task } from "@/lib/types";

const PRIORITY_RANK: Record<Task["priority"], number> = {
  low: 0,
  medium: 1,
  high: 2,
  urgent: 3,
};

export function WhatIfCard({ tasks }: { tasks: Task[] }) {
  const { user } = useCurrentUser();
  const capacity = user?.settings.capacityMinutes ?? 240;
  const { update } = useTaskMutations();

  const [manual, setManual] = useState<Set<string> | null>(null);
  const [applying, setApplying] = useState(false);

  const base = useMemo(() => whatIf(tasks, new Set<string>(), capacity), [tasks, capacity]);

  const autoSelected = useMemo(() => {
    const next = new Set<string>();
    if (base.before <= base.capacity || !base.pending.length) return next;

    const candidates = [...base.pending].sort(
      (a, b) =>
        PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
        (b.estimate ?? 0) - (a.estimate ?? 0),
    );

    let total = base.before;
    for (const task of candidates) {
      if (total <= base.capacity) break;
      next.add(task.id);
      total -= task.estimate ?? 0;
    }
    return next;
  }, [base]);

  const selected = manual ?? autoSelected;
  const plan = useMemo(() => whatIf(tasks, selected, capacity), [tasks, selected, capacity]);

  const toggle = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setManual(next);
  };

  const apply = async () => {
    if (!selected.size) return;
    setApplying(true);

    const tomorrow = startOfDay(new Date());
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0);

    try {
      await Promise.all(
        plan.deferred.map((task) =>
          update.mutateAsync({
            id: task.id,
            patch: { dueDate: tomorrow.toISOString() },
          }),
        ),
      );
      toast.success(
        `${plan.deferred.length} task${plan.deferred.length === 1 ? "" : "s"} moved to tomorrow`,
        { description: "A lighter day, on purpose." },
      );
      setManual(new Set());
    } catch {
      // errors surface per mutation
    } finally {
      setApplying(false);
    }
  };

  const afterPercent = Math.min(100, Math.round((plan.after / plan.capacity) * 100));
  const beforeWidth = Math.min(100, Math.round((plan.before / plan.capacity) * 100));

  return (
    <section
      id="what-if"
      className="scroll-mt-24 rounded-3xl border border-line bg-surface p-5 shadow-soft sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-2xl bg-accent-soft text-accent">
            <MoveRight className="size-5" />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold tracking-tight text-ink">
              What if?
            </h2>
            <p className="text-xs text-muted">
              Try moving today&apos;s tasks to tomorrow. Nothing changes until you say so.
            </p>
          </div>
        </div>
        <Badge tone={plan.status === "over" ? "danger" : plan.status === "comfortable" ? "mint" : "warning"}>
          {plan.status === "empty"
            ? "Clear day"
            : plan.status === "over"
              ? "Still over"
              : plan.status === "tight"
                ? "Full"
                : "Fits well"}
        </Badge>
      </div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-end gap-3">
          <p className="font-display text-3xl font-bold tabular leading-none tracking-tight text-ink">
            {formatMinutes(plan.after)}
          </p>
          {plan.freed > 0 ? (
            <p className="text-xs font-medium text-mint">
              {formatMinutes(plan.freed)} freed
            </p>
          ) : (
            <p className="text-xs font-medium text-muted">no change yet</p>
          )}
        </div>
        <p className="text-2xs text-muted">
          currently {formatMinutes(plan.before)} · capacity {formatMinutes(plan.capacity)}
        </p>
      </div>

      <div className="mt-3 space-y-1.5">
        <div className="relative h-2 overflow-hidden rounded-full bg-surface-muted">
          <div
            className="h-full rounded-full bg-[linear-gradient(90deg,var(--accent),var(--pink))] transition-all duration-500"
            style={{ width: `${Math.max(2, afterPercent)}%` }}
          />
          {plan.freed > 0 ? (
            <div
              aria-hidden
              className="absolute inset-y-0 right-0 bg-danger/15"
              style={{ width: `${Math.max(0, beforeWidth - afterPercent)}%` }}
            />
          ) : null}
        </div>
        <div className="flex items-center justify-between text-2xs text-muted">
          <span>{plan.remaining.length} staying today</span>
          <span>{plan.deferred.length} moving</span>
        </div>
      </div>

      {plan.deferred.length ? (
        <div className="mt-4 rounded-2xl border border-line bg-surface-muted/40 p-3">
          <p className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.12em] text-muted">
            <CalendarPlus className="size-3.5" />
            Tomorrow
          </p>
          <p className="mt-1 text-xs text-ink-soft">
            Would go from {formatMinutes(plan.tomorrowBefore)} to{" "}
            <span className={plan.tomorrowOver ? "font-semibold text-danger" : "font-semibold text-ink"}>
              {formatMinutes(plan.tomorrowAfter)}
            </span>
          </p>
          {plan.tomorrowOver ? (
            <p className="mt-1 text-2xs leading-relaxed text-danger">
              That pushes tomorrow past capacity too. Consider moving only part of the load.
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-4 space-y-1.5">
        {plan.pending.length ? (
          plan.pending.map((task) => {
            const checked = selected.has(task.id);
            return (
              <div
                key={task.id}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl border px-2.5 py-2 transition-colors",
                  checked
                    ? "border-accent/30 bg-accent-soft/40"
                    : "border-transparent hover:bg-surface-muted/60",
                )}
              >
                <Checkbox
                  checked={checked}
                  onChange={() => toggle(task.id)}
                  ariaLabel={`Defer ${task.title} to tomorrow`}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-ink">{task.title}</p>
                  <div className="mt-0.5 flex items-center gap-2 text-[10px] text-muted">
                    <span className="flex items-center gap-1">
                      <span className={cn("size-1.5 rounded-full", PRIORITY_META[task.priority].dot)} />
                      {PRIORITY_META[task.priority].label}
                    </span>
                    <span>{task.estimate}m</span>
                    {task.energy ? <span className="capitalize">{task.energy}</span> : null}
                  </div>
                </div>
                {checked ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-accent">
                    Tomorrow <ArrowRight className="size-2.5" />
                  </span>
                ) : null}
              </div>
            );
          })
        ) : (
          <div className="rounded-2xl border border-dashed border-line px-4 py-8 text-center">
            <Sparkles className="mx-auto size-5 text-mint" />
            <p className="mt-2 text-sm font-medium text-ink">Nothing left to move</p>
            <p className="mt-0.5 text-xs text-muted">
              Today&apos;s list is already clear. Enjoy the space.
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <p className="text-2xs text-muted">
          {selected.size
            ? `${plan.deferred.length} selected · ${formatMinutes(plan.freed)} would move`
            : "Select tasks to see the shape of a lighter day."}
        </p>
        <Button
          size="sm"
          onClick={apply}
          disabled={!selected.size || applying}
          className="gap-1.5"
        >
          {applying ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
          {applying ? "Moving…" : "Keep this plan"}
        </Button>
      </div>
    </section>
  );
}
