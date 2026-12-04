"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { format } from "date-fns";
import {
  Coffee,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
  TrendingUp,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { cn, dayKey, startOfDay } from "@/lib/utils";
import { celebrate } from "@/lib/confetti";
import { useCurrentUser } from "@/components/app/user-context";
import { useTasks } from "@/hooks/use-data";
import { useFocusMutations, useFocusSessions } from "@/hooks/use-focus";
import { Button } from "@/components/ui/button";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Segmented } from "@/components/ui/segmented";

type FocusMode = "focus" | "break";

const FOCUS_DURATIONS = [15, 25, 45, 50, 60];
const BREAK_DURATIONS = [5, 10, 15, 20];

export function FocusView({ initialTaskId = "" }: { initialTaskId?: string }) {
  const { user } = useCurrentUser();
  const { data: tasks } = useTasks();
  const { data: sessions } = useFocusSessions();
  const { save } = useFocusMutations();

  const focusDefault = user?.settings.focusMinutes ?? 25;
  const breakDefault = user?.settings.breakMinutes ?? 5;

  const [mode, setMode] = useState<FocusMode>("focus");
  const [duration, setDuration] = useState(focusDefault);
  const [remaining, setRemaining] = useState(focusDefault * 60);
  const [running, setRunning] = useState(false);
  const [taskId, setTaskId] = useState(initialTaskId);

  const endRef = useRef<number | null>(null);
  const completedRef = useRef(false);
  const completeRef = useRef<() => void>(() => {});

  const openTasks = useMemo(
    () =>
      (tasks ?? [])
        .filter((task) => !task.deletedAt && task.status !== "done")
        .sort((a, b) => a.order - b.order),
    [tasks],
  );

  const selectedTask = openTasks.find((task) => task.id === taskId) ?? null;
  const sessionLabel = selectedTask?.title ?? (mode === "focus" ? "Focus session" : "Break");

  const saveSession = useCallback(
    (minutes: number, sessionMode: FocusMode, label: string) => {
      save.mutate({
        taskId: sessionMode === "focus" ? taskId || null : null,
        label,
        minutes,
        mode: sessionMode,
        startedAt: new Date(Date.now() - minutes * 60_000).toISOString(),
        endedAt: new Date().toISOString(),
      });
    },
    [save, taskId],
  );

  const handleComplete = useCallback(() => {
    saveSession(duration, mode, sessionLabel);

    if (mode === "focus") {
      if (user?.settings.confetti !== false) celebrate();
      toast.success("Focus session complete", {
        description: `${duration} minutes banked. Take the break — you earned it.`,
      });
    } else {
      toast("Break's over", { description: "Stretch, breathe, then begin again." });
    }

    const nextMode: FocusMode = mode === "focus" ? "break" : "focus";
    const nextDuration = nextMode === "focus" ? focusDefault : breakDefault;
    setMode(nextMode);
    setDuration(nextDuration);
    setRemaining(nextDuration * 60);
    setRunning(false);
    completedRef.current = false;
  }, [saveSession, duration, mode, sessionLabel, user?.settings.confetti, focusDefault, breakDefault]);

  useEffect(() => {
    completeRef.current = handleComplete;
  }, [handleComplete]);

  useEffect(() => {
    if (!running) return;

    const tick = () => {
      if (endRef.current == null) return;
      const left = Math.max(0, Math.ceil((endRef.current - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0 && !completedRef.current) {
        completedRef.current = true;
        endRef.current = null;
        completeRef.current();
      }
    };

    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [running]);

  const start = () => {
    completedRef.current = false;
    endRef.current = Date.now() + Math.max(1, remaining) * 1000;
    setRunning(true);
  };

  const pause = () => {
    if (endRef.current != null) {
      setRemaining(Math.max(0, Math.ceil((endRef.current - Date.now()) / 1000)));
    }
    endRef.current = null;
    setRunning(false);
  };

  const toggleRunning = () => {
    if (running) pause();
    else start();
  };

  const reset = () => {
    endRef.current = null;
    completedRef.current = false;
    setRunning(false);
    setRemaining(duration * 60);
  };

  const switchMode = (next: FocusMode) => {
    if (running || next === mode) return;
    endRef.current = null;
    completedRef.current = false;
    setMode(next);
    const nextDuration = next === "focus" ? focusDefault : breakDefault;
    setDuration(nextDuration);
    setRemaining(nextDuration * 60);
  };

  const pickDuration = (minutes: number) => {
    if (running) return;
    endRef.current = null;
    completedRef.current = false;
    setDuration(minutes);
    setRemaining(minutes * 60);
  };

  const finishEarly = () => {
    const elapsed = duration * 60 - remaining;
    if (elapsed < 60) {
      reset();
      return;
    }
    const minutes = Math.max(1, Math.round(elapsed / 60));
    saveSession(minutes, mode, sessionLabel);
    toast.success("Session saved", {
      description: `${minutes} minute${minutes === 1 ? "" : "s"} logged${mode === "focus" ? ". Nice work." : "."}`,
    });
    endRef.current = null;
    completedRef.current = false;
    setRunning(false);
    setRemaining(duration * 60);
  };

  const totalSeconds = duration * 60;
  const progress = totalSeconds > 0 ? ((totalSeconds - remaining) / totalSeconds) * 100 : 0;
  const minutesLabel = String(Math.floor(remaining / 60)).padStart(2, "0");
  const secondsLabel = String(remaining % 60).padStart(2, "0");

  const stats = useMemo(() => {
    const list = sessions ?? [];
    const focusOnly = list.filter((session) => session.mode === "focus");
    const todayKey = dayKey(new Date());
    const today = focusOnly.filter((session) => dayKey(session.endedAt) === todayKey);
    const todayMinutes = Math.round(today.reduce((sum, session) => sum + session.minutes, 0));

    const week = Array.from({ length: 7 }, (_, index) => {
      const date = startOfDay(new Date());
      date.setDate(date.getDate() - (6 - index));
      const key = dayKey(date);
      const minutes = focusOnly
        .filter((session) => dayKey(session.endedAt) === key)
        .reduce((sum, session) => sum + session.minutes, 0);
      return {
        key,
        label: format(date, "EEEEE"),
        minutes: Math.round(minutes),
      };
    });

    const weekTotal = week.reduce((sum, day) => sum + day.minutes, 0);
    const max = Math.max(1, ...week.map((day) => day.minutes));

    const focusDays = new Set(focusOnly.map((session) => dayKey(session.endedAt)));
    const cursor = startOfDay(new Date());
    if (!focusDays.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
    let streak = 0;
    while (focusDays.has(dayKey(cursor)) && streak < 3650) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    return { todayMinutes, todayCount: today.length, week, weekTotal, max, streak };
  }, [sessions]);

  const capacity = user?.settings.capacityMinutes ?? 240;
  const capacityPercent = Math.min(100, Math.round((stats.todayMinutes / Math.max(1, capacity)) * 100));

  return (
    <div className="space-y-6">
      <header className="animate-rise flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.18em] text-muted">
            <Timer className="size-3.5" />
            Rituals
          </p>
          <h1 className="mt-1.5 font-display text-[1.9rem] font-bold leading-tight tracking-tight text-ink sm:text-[2.2rem]">
            Focus
          </h1>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
            One task, one timer, no noise. Bank a little deep work and let the rest wait.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-2xs font-semibold text-muted shadow-soft">
          <Sparkles className="size-3.5 text-accent" />
          {focusDefault} min focus · {breakDefault} min break
        </span>
      </header>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className="relative overflow-hidden rounded-3xl border border-line bg-surface p-5 shadow-soft sm:p-7">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-accent/10 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 -left-24 size-64 rounded-full bg-pink/10 blur-3xl"
          />

          <div className="relative flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold tracking-tight text-ink">
                {mode === "focus" ? "Deep focus" : "Recharge"}
              </h2>
              <p className="text-xs text-muted">
                {mode === "focus"
                  ? "Single-task. Phone face down."
                  : "Step away from the screen for a moment."}
              </p>
            </div>
            <div className={cn(running && "pointer-events-none opacity-60")}>
              <Segmented
                value={mode}
                onChange={switchMode}
                options={[
                  { value: "focus", label: "Focus", icon: <Zap className="size-3.5" /> },
                  { value: "break", label: "Break", icon: <Coffee className="size-3.5" /> },
                ]}
              />
            </div>
          </div>

          <div className="relative mt-7 flex flex-col items-center">
            <ProgressRing
              value={progress}
              size={232}
              stroke={13}
              className={mode === "break" ? "opacity-95" : undefined}
            >
              <div className="text-center">
                <p className="font-display text-[2.7rem] font-bold tabular leading-none tracking-tight text-ink">
                  {minutesLabel}:{secondsLabel}
                </p>
                <p className="mt-1.5 text-2xs font-semibold uppercase tracking-[0.16em] text-muted">
                  {running ? "In progress" : remaining < totalSeconds ? "Paused" : mode === "focus" ? "Ready" : "Break ready"}
                </p>
              </div>
            </ProgressRing>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              <Button size="lg" onClick={toggleRunning} className="min-w-36">
                {running ? <Pause className="size-4" /> : <Play className="size-4" />}
                {running
                  ? "Pause"
                  : remaining < totalSeconds
                    ? "Resume"
                    : mode === "focus"
                      ? "Start focus"
                      : "Start break"}
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={reset}
                disabled={!running && remaining === totalSeconds}
              >
                <RotateCcw className="size-4" />
                Reset
              </Button>
              {remaining < totalSeconds ? (
                <Button variant="ghost" size="lg" onClick={finishEarly}>
                  Finish &amp; save
                </Button>
              ) : null}
            </div>

            <div className="mt-6 w-full max-w-sm">
              <label
                htmlFor="focus-task"
                className="mb-1.5 block text-2xs font-semibold uppercase tracking-[0.14em] text-muted"
              >
                What are you focusing on?
              </label>
              <select
                id="focus-task"
                value={taskId}
                onChange={(event) => setTaskId(event.target.value)}
                className="h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink outline-none transition-colors focus:border-accent/70 focus:ring-4 focus:ring-accent/10"
              >
                <option value="">No task — just focus</option>
                {openTasks.map((task) => (
                  <option key={task.id} value={task.id}>
                    {task.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
              {(mode === "focus" ? FOCUS_DURATIONS : BREAK_DURATIONS).map((minutes) => (
                <button
                  key={minutes}
                  type="button"
                  disabled={running}
                  onClick={() => pickDuration(minutes)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-2xs font-semibold transition-colors",
                    duration === minutes
                      ? "border-accent/50 bg-accent-soft text-accent"
                      : "border-line text-muted hover:border-line-strong hover:text-ink",
                    running && "cursor-not-allowed opacity-60",
                  )}
                >
                  {minutes}m
                </button>
              ))}
            </div>
          </div>
        </section>

        <aside className="space-y-4">
          <div className="relative overflow-hidden rounded-3xl border border-line bg-surface p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-ink">Today</h3>
              <span className="grid size-7 place-items-center rounded-lg bg-accent-soft text-accent">
                <Zap className="size-4" />
              </span>
            </div>
            <p className="mt-3 font-display text-3xl font-bold tabular text-ink">
              {stats.todayMinutes}
              <span className="ml-1 text-xs font-medium text-muted">min</span>
            </p>
            <p className="mt-0.5 text-2xs text-muted">
              {stats.todayCount} session{stats.todayCount === 1 ? "" : "s"} ·{" "}
              {Math.max(0, capacity - stats.todayMinutes)} min left in capacity
            </p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-muted">
              <div
                className="h-full rounded-full bg-[linear-gradient(90deg,var(--accent),var(--pink))] transition-all duration-500"
                style={{ width: `${capacityPercent}%` }}
              />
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
            </div>
            <div className="rounded-2xl border border-line bg-surface p-4 shadow-soft">
              <div className="flex items-center gap-1.5 text-mint">
                <TrendingUp className="size-4" />
                <span className="text-2xs font-semibold uppercase tracking-[0.12em]">Week</span>
              </div>
              <p className="mt-2 font-display text-2xl font-bold tabular text-ink">
                {stats.weekTotal}
                <span className="ml-1 text-xs font-medium text-muted">min</span>
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-line bg-surface p-5 shadow-soft">
            <div className="flex items-baseline justify-between">
              <h3 className="text-sm font-semibold text-ink">Last 7 days</h3>
              <span className="text-2xs text-muted">focus minutes</span>
            </div>
            <div className="mt-4 flex items-end justify-between gap-1.5">
              {stats.week.map((day) => {
                const height =
                  day.minutes === 0 ? 4 : Math.max(8, Math.round((day.minutes / stats.max) * 80));
                const isToday = day.key === dayKey(new Date());
                return (
                  <div key={day.key} className="group flex flex-1 flex-col items-center gap-1.5">
                    <div className="flex h-20 w-full items-end" title={`${day.minutes} minutes`}>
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
            <h3 className="text-sm font-semibold text-ink">Recent sessions</h3>
            <div className="mt-2 divide-y divide-line">
              {(sessions ?? []).slice(0, 6).map((session) => (
                <div key={session.id} className="flex items-center gap-2.5 py-2.5">
                  <span
                    className={cn(
                      "grid size-7 shrink-0 place-items-center rounded-lg",
                      session.mode === "focus"
                        ? "bg-accent-soft text-accent"
                        : "bg-mint-soft text-mint",
                    )}
                  >
                    {session.mode === "focus" ? (
                      <Zap className="size-3.5" />
                    ) : (
                      <Coffee className="size-3.5" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-ink">{session.label}</p>
                    <p className="text-2xs text-muted">
                      {format(new Date(session.endedAt), "MMM d · h:mm a")}
                    </p>
                  </div>
                  <span className="text-2xs font-semibold tabular text-ink">
                    {Math.round(session.minutes)}m
                  </span>
                </div>
              ))}
              {!(sessions ?? []).length ? (
                <p className="py-4 text-center text-xs text-muted">
                  Your first session will show up here.
                </p>
              ) : null}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
