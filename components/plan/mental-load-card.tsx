"use client";

import { useMemo } from "react";
import { Brain, CloudLightning, Info } from "lucide-react";
import { mentalLoad } from "@/lib/insights";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ProgressRing } from "@/components/ui/progress-ring";
import type { Task } from "@/lib/types";

const BAND_META = {
  light: { tone: "mint" as const, text: "text-mint", bar: "var(--mint)" },
  steady: { tone: "info" as const, text: "text-info", bar: "var(--info)" },
  heavy: { tone: "warning" as const, text: "text-warning", bar: "var(--warning)" },
  overloaded: { tone: "danger" as const, text: "text-danger", bar: "var(--danger)" },
};

export function MentalLoadCard({ tasks }: { tasks: Task[] }) {
  const load = useMemo(() => mentalLoad(tasks), [tasks]);
  const meta = BAND_META[load.band];
  const maxPoints = Math.max(1, ...load.drivers.map((driver) => driver.points));

  return (
    <section className="flex h-full flex-col rounded-3xl border border-line bg-surface p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-2xl bg-surface-muted text-ink-soft">
            <Brain className="size-4" />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold tracking-tight text-ink">
              Mental load
            </h2>
            <p className="text-xs text-muted">How much is quietly running in the background.</p>
          </div>
        </div>
        <Badge tone={meta.tone}>{load.label}</Badge>
      </div>

      <div className="mt-5 flex items-center gap-5">
        <ProgressRing value={load.score} size={104} stroke={9}>
          <div className="text-center">
            <p className="font-display text-2xl font-bold tabular leading-none text-ink">
              {load.score}
            </p>
            <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-muted">load</p>
          </div>
        </ProgressRing>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium leading-relaxed text-ink">{load.note}</p>
          <p className="mt-2 text-2xs text-muted">
            {load.open} open · {load.overdue} overdue · {load.deep} deep work
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-2.5">
        {load.drivers.length ? (
          load.drivers.slice(0, 4).map((driver) => (
            <div key={driver.key}>
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-xs font-medium text-ink-soft">
                  {driver.label}
                  <span className="ml-1.5 font-normal text-muted">· {driver.detail}</span>
                </p>
                <span className={cn("text-2xs font-semibold tabular", meta.text)}>
                  +{driver.points}
                </span>
              </div>
              <div className="mt-1 h-1 overflow-hidden rounded-full bg-surface-muted">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.max(4, Math.round((driver.points / maxPoints) * 100))}%`,
                    backgroundColor: meta.bar,
                  }}
                />
              </div>
            </div>
          ))
        ) : (
          <div className="flex items-start gap-2 rounded-2xl border border-dashed border-line px-3.5 py-3">
            <CloudLightning className="mt-0.5 size-4 shrink-0 text-mint" />
            <p className="text-xs leading-relaxed text-muted">
              Nothing is weighing on you right now. That&apos;s not luck — it&apos;s maintenance.
            </p>
          </div>
        )}
      </div>

      <p className="mt-auto flex items-start gap-1.5 pt-4 text-2xs leading-relaxed text-muted/80">
        <Info className="mt-0.5 size-3 shrink-0" />
        Load is a nudge, not a diagnosis. One closed loop usually helps more than a perfect plan.
      </p>
    </section>
  );
}
