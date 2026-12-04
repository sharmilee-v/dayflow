"use client";

import { useMemo } from "react";
import { ArrowDown, CalendarClock, Gauge, Sparkles } from "lucide-react";
import { useCurrentUser } from "@/components/app/user-context";
import { formatMinutes } from "@/lib/date";
import { realityCheck } from "@/lib/insights";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { Task } from "@/lib/types";

const VERDICT_META = {
  clear: { tone: "mint" as const, bar: "linear-gradient(90deg, var(--mint), var(--info))" },
  balanced: { tone: "mint" as const, bar: "linear-gradient(90deg, var(--mint), var(--accent))" },
  tight: { tone: "warning" as const, bar: "linear-gradient(90deg, var(--warning), var(--orange))" },
  over: { tone: "danger" as const, bar: "linear-gradient(90deg, var(--orange), var(--danger))" },
};

export function RealityCheckCard({ tasks }: { tasks: Task[] }) {
  const { user } = useCurrentUser();
  const capacity = user?.settings.capacityMinutes ?? 240;

  const check = useMemo(() => realityCheck(tasks, capacity), [tasks, capacity]);
  const meta = VERDICT_META[check.verdict];
  const width = Math.min(100, Math.max(2, check.percent));

  return (
    <section className="relative overflow-hidden rounded-3xl border border-line bg-surface p-5 shadow-soft sm:p-6">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 -top-24 size-56 rounded-full bg-accent/10 blur-3xl"
      />

      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-2xl bg-accent-soft text-accent">
            <Gauge className="size-5" />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold tracking-tight text-ink">
              Reality check
            </h2>
            <p className="text-xs text-muted">Your estimates against the hours you actually have.</p>
          </div>
        </div>
        <Badge tone={meta.tone}>{check.headline}</Badge>
      </div>

      <div className="relative mt-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-display text-3xl font-bold tabular leading-none tracking-tight text-ink">
            {formatMinutes(check.estimate)}
          </p>
          <p className="mt-1 text-2xs text-muted">
            planned of {formatMinutes(check.capacity)} capacity
          </p>
        </div>
        <p
          className={cn(
            "text-right text-xs font-semibold tabular",
            check.remaining < 0 ? "text-danger" : "text-mint",
          )}
        >
          {check.remaining < 0
            ? `${formatMinutes(Math.abs(check.remaining))} over`
            : `${formatMinutes(check.remaining)} left`}
        </p>
      </div>

      <div className="relative mt-3 h-2.5 overflow-hidden rounded-full bg-surface-muted">
        <div
          className="h-full rounded-full transition-[width] duration-700"
          style={{ width: `${width}%`, background: meta.bar }}
        />
        {check.percent > 100 ? (
          <div
            aria-hidden
            className="absolute inset-y-0 right-0 w-2 bg-[repeating-linear-gradient(135deg,var(--danger)_0_3px,transparent_3px_6px)] opacity-70"
          />
        ) : null}
      </div>

      <div className="relative mt-4 grid grid-cols-3 gap-2">
        <Stat label="Due today" value={`${check.dueToday.length}`} icon={<CalendarClock className="size-3.5" />} />
        <Stat
          label="Overdue"
          value={`${check.overdue.length}`}
          icon={<ArrowDown className="size-3.5" />}
          tone={check.overdue.length ? "danger" : undefined}
        />
        <Stat
          label="Verdict"
          value={check.verdict === "over" ? "Move 1" : "Doable"}
          icon={<Sparkles className="size-3.5" />}
        />
      </div>

      <p className="relative mt-4 text-xs leading-relaxed text-muted">{check.detail}</p>

      {check.verdict === "over" || check.verdict === "tight" ? (
        <a
          href="#what-if"
          className="relative mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-accent transition-colors hover:text-accent-strong"
        >
          Explore what could move
          <ArrowDown className="size-3.5" />
        </a>
      ) : null}
    </section>
  );
}

function Stat({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  tone?: "danger";
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface-muted/40 px-3 py-2.5">
      <span
        className={cn(
          "flex items-center gap-1 text-2xs font-medium",
          tone === "danger" ? "text-danger" : "text-muted",
        )}
      >
        {icon}
        {label}
      </span>
      <p className="mt-1 text-sm font-semibold tabular text-ink">{value}</p>
    </div>
  );
}
