"use client";

import { Compass, Info, Sparkles } from "lucide-react";
import { useTasks } from "@/hooks/use-data";
import { Skeleton } from "@/components/ui/skeleton";
import { EnergyMatchCard } from "./energy-match-card";
import { MentalLoadCard } from "./mental-load-card";
import { RealityCheckCard } from "./reality-check-card";
import { WhatIfCard } from "./what-if-card";

export function PlanView() {
  const { data: tasks, isLoading } = useTasks();
  const list = tasks ?? [];

  return (
    <div className="space-y-6">
      <header className="animate-rise">
        <p className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.18em] text-muted">
          <Compass className="size-3.5" />
          Plan
        </p>
        <h1 className="mt-1.5 font-display text-[1.9rem] font-bold leading-tight tracking-tight text-ink sm:text-[2.2rem]">
          Plan with reality
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
          A day has edges. Check whether the plan fits, notice what you&apos;re carrying, and
          choose what actually deserves your energy.
        </p>
      </header>

      {isLoading && !tasks ? (
        <div className="space-y-4">
          <Skeleton className="h-56 w-full rounded-3xl" />
          <div className="grid gap-4 lg:grid-cols-2">
            <Skeleton className="h-80 rounded-3xl" />
            <Skeleton className="h-80 rounded-3xl" />
          </div>
          <Skeleton className="h-72 w-full rounded-3xl" />
        </div>
      ) : (
        <>
          <RealityCheckCard tasks={list} />

          <div className="grid gap-4 lg:grid-cols-2">
            <MentalLoadCard tasks={list} />
            <EnergyMatchCard tasks={list} />
          </div>

          <WhatIfCard tasks={list} />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-line bg-[linear-gradient(135deg,var(--accent-soft),transparent_70%)] p-5">
            <div className="flex items-start gap-2.5">
              <Sparkles className="mt-0.5 size-4 shrink-0 text-accent" />
              <p className="max-w-xl text-xs leading-relaxed text-ink-soft">
                Every estimate lives on the task itself. Open any task and adjust its effort or
                energy so these numbers stay honest.
              </p>
            </div>
            <p className="flex items-center gap-1.5 text-2xs text-muted">
              <Info className="size-3.5" />
              Built for a human day, not an ideal one.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
