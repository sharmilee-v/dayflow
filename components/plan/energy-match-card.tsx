"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BatteryCharging, Play, Sparkles } from "lucide-react";
import { energyMatches } from "@/lib/insights";
import { ENERGY_META, ENERGY_OPTIONS, PRIORITY_META } from "@/lib/constants";
import { describeDue } from "@/lib/date";
import { cn } from "@/lib/utils";
import { Segmented } from "@/components/ui/segmented";
import type { Energy, Task } from "@/lib/types";

const WINDOWS = [15, 30, 45, 60, 90];

export function EnergyMatchCard({ tasks }: { tasks: Task[] }) {
  const [energy, setEnergy] = useState<Energy>("deep");
  const [minutes, setMinutes] = useState(30);

  const matches = useMemo(
    () => energyMatches(tasks, energy, minutes).slice(0, 4),
    [tasks, energy, minutes],
  );

  const meta = ENERGY_META[energy];

  return (
    <section className="flex h-full flex-col rounded-3xl border border-line bg-surface p-5 shadow-soft">
      <div className="flex items-start gap-2.5">
        <span className="grid size-9 place-items-center rounded-2xl bg-pink/12 text-pink">
          <BatteryCharging className="size-4" />
        </span>
        <div>
          <h2 className="font-display text-base font-semibold tracking-tight text-ink">
            Energy matching
          </h2>
          <p className="text-xs text-muted">Meet yourself where you are, not where you should be.</p>
        </div>
      </div>

      <div className="mt-4">
        <div className="[&>div]:w-full [&_button]:flex-1">
          <Segmented
            value={energy}
            onChange={setEnergy}
            size="sm"
            options={ENERGY_OPTIONS.map((option) => ({
              value: option.value,
              label: option.short,
            }))}
          />
        </div>
        <p className="mt-2 text-2xs text-muted">{meta.description}</p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-2xs font-medium text-muted">Time:</span>
        {WINDOWS.map((window) => (
          <button
            key={window}
            type="button"
            onClick={() => setMinutes(window)}
            className={cn(
              "rounded-full border px-2.5 py-1 text-2xs font-semibold transition-colors",
              minutes === window
                ? "border-accent/50 bg-accent-soft text-accent"
                : "border-line text-muted hover:border-line-strong hover:text-ink",
            )}
          >
            {window}m
          </button>
        ))}
      </div>

      <div className="mt-4 flex-1 space-y-2">
        {matches.length ? (
          matches.map(({ task, reasons }) => {
            const due = task.dueDate ? describeDue(task.dueDate) : null;
            return (
              <div
                key={task.id}
                className="group flex items-center gap-2.5 rounded-2xl border border-line/70 px-3 py-2.5 transition-colors hover:border-line-strong hover:bg-surface-muted/50"
              >
                <span className={cn("size-2 shrink-0 rounded-full", PRIORITY_META[task.priority].dot)} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-ink">{task.title}</p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-muted">
                    <span>{task.estimate}m</span>
                    {due ? (
                      <span className={due.overdue ? "text-danger" : undefined}>{due.label}</span>
                    ) : null}
                    {reasons.map((reason) => (
                      <span
                        key={reason}
                        className="rounded-full bg-surface-muted px-1.5 py-0.5 font-medium text-ink-soft"
                      >
                        {reason}
                      </span>
                    ))}
                  </div>
                </div>
                <Link
                  href={`/focus?task=${task.id}`}
                  aria-label={`Focus on ${task.title}`}
                  className="grid size-7 shrink-0 place-items-center rounded-lg text-muted opacity-0 transition-all hover:bg-accent-soft hover:text-accent group-hover:opacity-100 focus-visible:opacity-100"
                >
                  <Play className="size-3.5" />
                </Link>
              </div>
            );
          })
        ) : (
          <div className="rounded-2xl border border-dashed border-line px-3.5 py-6 text-center">
            <Sparkles className="mx-auto size-4 text-accent" />
            <p className="mt-1.5 text-xs font-medium text-ink">Nothing fits right now</p>
            <p className="mt-0.5 text-2xs leading-relaxed text-muted">
              Try a longer window or a different energy. Or simply rest.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
