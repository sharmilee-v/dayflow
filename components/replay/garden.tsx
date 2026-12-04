"use client";

import { useMemo } from "react";
import { Flower2, Sparkles } from "lucide-react";
import { gardenState } from "@/lib/insights";
import { cn } from "@/lib/utils";
import type { FocusSession, Habit, Task } from "@/lib/types";

export function ProgressGarden({
  tasks,
  habits,
  sessions,
}: {
  tasks: Task[];
  habits: Habit[];
  sessions: FocusSession[];
}) {
  const garden = useMemo(() => gardenState(tasks, habits, sessions), [tasks, habits, sessions]);

  const height = 34 + garden.level * 19;
  const leafCount = Math.min(5, Math.max(0, garden.level));
  const top = { x: 120, y: 152 - height };

  return (
    <section className="relative overflow-hidden rounded-3xl border border-line bg-[linear-gradient(160deg,var(--mint-soft),transparent_60%)] p-5 shadow-soft sm:p-6">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-16 -top-20 size-48 rounded-full bg-mint/10 blur-3xl"
      />

      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-2xl bg-mint-soft text-mint">
            <Flower2 className="size-5" />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold tracking-tight text-ink">
              Progress garden
            </h2>
            <p className="text-xs text-muted">Everything you tend, growing in one place.</p>
          </div>
        </div>
        <span className="rounded-full border border-mint/20 bg-mint-soft px-2.5 py-1 text-2xs font-semibold text-mint">
          {garden.stage}
        </span>
      </div>

      <div className="relative mt-4 grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_220px]">
        <div>
          <p className="font-display text-2xl font-bold tabular leading-none text-ink">
            {garden.points}
            <span className="ml-1.5 text-xs font-medium text-muted">growth points</span>
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            {garden.level === 0
              ? "Every garden starts underground. Finish one thing to break the soil."
              : garden.level >= 5
                ? "Look at that. Not a productivity score — evidence of a life you're tending."
                : "Small acts compound. Keep watering the ordinary days."}
          </p>

          <div className="mt-3">
            <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted">
              <div
                className="h-full rounded-full bg-[linear-gradient(90deg,var(--mint),var(--accent))] transition-all duration-700"
                style={{ width: `${Math.max(2, garden.progress)}%` }}
              />
            </div>
            <p className="mt-1 text-2xs text-muted">
              {garden.nextAt !== null
                ? `${garden.nextAt - garden.points} points to the next stage`
                : "Fully grown — keep it alive anyway."}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <GardenStat label="Completed" value={`${garden.completed}`} />
            <GardenStat label="Check-ins" value={`${garden.checkins}`} />
            <GardenStat label="Focus" value={`${garden.focusMinutes}m`} />
            <GardenStat label="Best streak" value={`${garden.bestStreak}d`} />
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[230px]">
          <svg viewBox="0 0 240 200" role="img" aria-label={`Garden stage: ${garden.stage}`} className="w-full">
            <defs>
              <linearGradient id="garden-pot" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--accent)" />
                <stop offset="100%" stopColor="var(--pink)" />
              </linearGradient>
              <radialGradient id="garden-glow" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="var(--mint)" stopOpacity="0.22" />
                <stop offset="100%" stopColor="var(--mint)" stopOpacity="0" />
              </radialGradient>
            </defs>

            <circle cx="120" cy="86" r="78" fill="url(#garden-glow)" />
            <circle cx="188" cy="40" r="11" fill="var(--warning)" opacity="0.16" />
            <circle cx="188" cy="40" r="6" fill="var(--warning)" opacity="0.45" />
            <circle cx="52" cy="58" r="2.2" fill="var(--accent)" opacity="0.5" />
            <circle cx="70" cy="36" r="1.6" fill="var(--pink)" opacity="0.55" />
            <circle cx="188" cy="86" r="1.8" fill="var(--mint)" opacity="0.6" />

            <ellipse cx="120" cy="188" rx="52" ry="6" fill="var(--ink)" opacity="0.07" />

            {garden.level > 0 ? (
              <>
                <path
                  d={`M120 152 C ${112} ${152 - height * 0.35}, ${128} ${152 - height * 0.7}, ${top.x} ${top.y}`}
                  fill="none"
                  stroke="var(--mint)"
                  strokeWidth="4"
                  strokeLinecap="round"
                />

                {Array.from({ length: leafCount }).map((_, index) => {
                  const fraction = (index + 1) / (leafCount + 1);
                  const y = 152 - height * fraction;
                  const side = index % 2 === 0 ? -1 : 1;
                  const x = 120 + side * 7;
                  return (
                    <ellipse
                      key={`leaf-${index}`}
                      cx={x + side * 11}
                      cy={y - 2}
                      rx="13"
                      ry="5.5"
                      fill="var(--mint)"
                      opacity={0.55 + fraction * 0.35}
                      transform={`rotate(${side * -28} ${x} ${y})`}
                    />
                  );
                })}

                {garden.level >= 4 ? (
                  <g>
                    {[0, 72, 144, 216, 288].map((angle) => {
                      const rad = (angle * Math.PI) / 180;
                      return (
                        <circle
                          key={`petal-${angle}`}
                          cx={top.x + Math.cos(rad) * 7.5}
                          cy={top.y + Math.sin(rad) * 7.5}
                          r="5.6"
                          fill="var(--pink)"
                          opacity="0.9"
                        />
                      );
                    })}
                    <circle cx={top.x} cy={top.y} r="4.2" fill="var(--warning)" />
                  </g>
                ) : (
                  <circle cx={top.x} cy={top.y} r="4.5" fill="var(--mint)" />
                )}
              </>
            ) : (
              <g>
                <ellipse cx="120" cy="150" rx="7" ry="9" fill="var(--ink)" opacity="0.18" />
                <circle cx="147" cy="128" r="2" fill="var(--accent)" opacity="0.5" />
              </g>
            )}

            <ellipse cx="120" cy="152" rx="21" ry="4.5" fill="#7a5236" opacity="0.55" />
            <path d="M98 152 L142 152 L136 184 Q120 188 104 184 Z" fill="url(#garden-pot)" />
            <rect x="92" y="145" width="56" height="9" rx="4.5" fill="url(#garden-pot)" />
            <rect x="92" y="145" width="56" height="3" rx="1.5" fill="#ffffff" opacity="0.25" />
          </svg>
        </div>
      </div>

      <p className="relative mt-3 flex items-center gap-1.5 text-2xs text-muted/80">
        <Sparkles className="size-3 text-mint" />
        Completed tasks, habit check-ins, focus minutes and streaks all feed the garden.
      </p>
    </section>
  );
}

function GardenStat({ label, value }: { label: string; value: string }) {
  return (
    <div className={cn("rounded-xl border border-line bg-surface/70 px-2.5 py-2")}>
      <p className="text-[10px] uppercase tracking-[0.1em] text-muted">{label}</p>
      <p className="mt-0.5 text-sm font-semibold tabular text-ink">{value}</p>
    </div>
  );
}
