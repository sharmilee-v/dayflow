"use client";

import { useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import {
  ArrowLeft,
  CheckCircle2,
  Coffee,
  History,
  Leaf,
  Moon,
  Save,
  Sparkles,
  Sun,
  Timer,
  Zap,
} from "lucide-react";
import { useCurrentUser } from "@/components/app/user-context";
import { useFocusSessions } from "@/hooks/use-focus";
import { useHabits } from "@/hooks/use-habits";
import { useReplays, useReplayMutation } from "@/hooks/use-replays";
import { useTasks } from "@/hooks/use-data";
import {
  completedOn,
  focusMinutesOn,
  habitCheckinsOn,
  isOpenTask,
  tasksDueOn,
} from "@/lib/insights";
import { dayKey, startOfDay } from "@/lib/utils";
import { REPLAY_MOODS } from "@/lib/constants";
import { formatDayTitle } from "@/lib/date";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { ProgressGarden } from "./garden";
import type { DayReplay, FocusSession } from "@/lib/types";

const PROMPTS = [
  "What actually happened today?",
  "What felt lighter than expected?",
  "What would you carry differently tomorrow?",
];

export function ReplayView() {
  const { user } = useCurrentUser();
  const { data: tasks, isLoading: tasksLoading } = useTasks();
  const { data: habits } = useHabits();
  const { data: sessions } = useFocusSessions();
  const { data: replays, isLoading: replaysLoading } = useReplays();

  const today = useMemo(() => startOfDay(new Date()), []);
  const todayKey = dayKey(today);

  const [selected, setSelected] = useState(todayKey);

  const date = useMemo(() => {
    const parsed = parseISO(selected);
    return Number.isNaN(parsed.getTime()) ? today : parsed;
  }, [selected, today]);

  const isToday = selected === todayKey;
  const existing = (replays ?? []).find((replay) => replay.date === selected);

  const completed = useMemo(() => completedOn(tasks ?? [], date), [tasks, date]);
  const focusMinutes = useMemo(() => focusMinutesOn(sessions ?? [], date), [sessions, date]);
  const checkins = useMemo(() => habitCheckinsOn(habits ?? [], date), [habits, date]);
  const dueToday = useMemo(() => tasksDueOn(tasks ?? [], date), [tasks, date]);
  const stillOpen = useMemo(() => (tasks ?? []).filter(isOpenTask).length, [tasks]);

  const focusSessions = useMemo(
    () =>
      (sessions ?? []).filter(
        (session) => session.mode === "focus" && dayKey(session.endedAt) === selected,
      ),
    [sessions, selected],
  );

  const loading = (tasksLoading || replaysLoading) && !tasks && !replays;

  return (
    <div className="space-y-6">
      <header className="animate-rise flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.18em] text-muted">
            <Moon className="size-3.5" />
            Reflect
          </p>
          <h1 className="mt-1.5 font-display text-[1.9rem] font-bold leading-tight tracking-tight text-ink sm:text-[2.2rem]">
            Day replay
          </h1>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
            Close the loop on today before tomorrow starts. A minute of honesty beats an hour of
            planning.
          </p>
        </div>

        {!isToday ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setSelected(todayKey)}
            className="gap-1.5"
          >
            <ArrowLeft className="size-3.5" />
            Back to today
          </Button>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-2xs font-semibold text-muted shadow-soft">
            <Sparkles className="size-3.5 text-accent" />
            {format(today, "EEEE, MMMM d")}
          </span>
        )}
      </header>

      <ProgressGarden tasks={tasks ?? []} habits={habits ?? []} sessions={sessions ?? []} />

      {loading ? (
        <Skeleton className="h-96 w-full rounded-3xl" />
      ) : (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <ReplayComposer
            key={`${selected}:${existing?.updatedAt ?? "new"}`}
            date={date}
            dateKey={selected}
            existing={existing}
            completed={completed}
            focusMinutes={focusMinutes}
            checkins={checkins}
            stillOpen={stillOpen}
            dueCount={dueToday.length}
            focusSessions={focusSessions}
            isToday={isToday}
          />

          <aside className="space-y-4">
            <div className="rounded-3xl border border-line bg-surface p-5 shadow-soft">
              <div className="flex items-center gap-2">
                <span className="grid size-7 place-items-center rounded-lg bg-surface-muted text-ink-soft">
                  <History className="size-4" />
                </span>
                <h3 className="text-sm font-semibold text-ink">Past replays</h3>
              </div>

              <div className="mt-3 space-y-1.5">
                {(replays ?? []).map((replay) => {
                  const option = REPLAY_MOODS.find((item) => item.value === replay.mood);
                  const active = replay.date === selected;
                  return (
                    <button
                      key={replay.id}
                      type="button"
                      onClick={() => setSelected(replay.date)}
                      className={cn(
                        "flex w-full items-start gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-colors",
                        active
                          ? "border-accent/30 bg-accent-soft/50"
                          : "border-transparent hover:bg-surface-muted/60",
                      )}
                    >
                      <span className="mt-0.5 text-base leading-none">{option?.emoji ?? "🌙"}</span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="text-xs font-semibold text-ink">
                            {replay.date === todayKey
                              ? "Today"
                              : format(parseISO(replay.date), "MMM d")}
                          </span>
                          <span className="text-[10px] text-muted">
                            {option?.label ?? "Replayed"}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-2xs text-muted">
                          {replay.reflection.trim() || "No words, just a mood."}
                        </span>
                      </span>
                    </button>
                  );
                })}

                {!replays?.length ? (
                  <div className="rounded-2xl border border-dashed border-line px-3.5 py-6 text-center">
                    <Sun className="mx-auto size-4 text-warning" />
                    <p className="mt-1.5 text-xs font-medium text-ink">No replays yet</p>
                    <p className="mt-0.5 text-2xs leading-relaxed text-muted">
                      Save tonight&apos;s and it will live here.
                    </p>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="rounded-3xl border border-line bg-[linear-gradient(140deg,var(--accent-soft),transparent_65%)] p-5">
              <Moon className="size-4 text-accent" />
              <p className="mt-2 text-sm font-medium leading-relaxed text-ink">
                {user?.name?.split(" ")[0] ?? "You"}, the day doesn&apos;t need to be perfect to be
                worth keeping.
              </p>
              <p className="mt-1 text-2xs text-muted">A replay is a record, not a report card.</p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function ReplayComposer({
  date,
  dateKey,
  existing,
  completed,
  focusMinutes,
  checkins,
  stillOpen,
  dueCount,
  focusSessions,
  isToday,
}: {
  date: Date;
  dateKey: string;
  existing?: DayReplay;
  completed: ReturnType<typeof completedOn>;
  focusMinutes: number;
  checkins: number;
  stillOpen: number;
  dueCount: number;
  focusSessions: FocusSession[];
  isToday: boolean;
}) {
  const { save } = useReplayMutation();
  const [reflection, setReflection] = useState(existing?.reflection ?? "");
  const [mood, setMood] = useState<string | null>(existing?.mood ?? null);

  const prompt = PROMPTS[date.getDate() % PROMPTS.length];
  const hasAnything = completed.length > 0 || focusMinutes > 0 || checkins > 0;

  const submit = () => {
    save.mutate({ date: dateKey, reflection, mood });
  };

  return (
    <section className="rounded-3xl border border-line bg-surface p-5 shadow-soft sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold tracking-tight text-ink">
            {isToday ? "Today" : formatDayTitle(date)}
          </h2>
          <p className="text-xs text-muted">
            {format(date, "EEEE, MMMM d, yyyy")}
            {existing ? " · saved" : " · not replayed yet"}
          </p>
        </div>
        {hasAnything ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-mint-soft px-2.5 py-1 text-2xs font-semibold text-mint">
            <CheckCircle2 className="size-3" />
            A day with evidence
          </span>
        ) : (
          <span className="rounded-full bg-surface-muted px-2.5 py-1 text-2xs font-semibold text-muted">
            Quiet day
          </span>
        )}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <ReplayStat
          icon={<CheckCircle2 className="size-3.5" />}
          label="Done"
          value={`${completed.length}`}
        />
        <ReplayStat icon={<Timer className="size-3.5" />} label="Focus" value={`${focusMinutes}m`} />
        <ReplayStat icon={<Leaf className="size-3.5" />} label="Habits" value={`${checkins}`} />
      </div>

      <div className="mt-5">
        <p className="text-2xs font-semibold uppercase tracking-[0.14em] text-muted">
          How did today feel?
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {REPLAY_MOODS.map((option) => {
            const active = mood === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setMood(active ? null : option.value)}
                aria-pressed={active}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all",
                  active
                    ? "border-accent/40 bg-accent-soft text-accent shadow-soft"
                    : "border-line text-muted hover:border-line-strong hover:text-ink",
                )}
              >
                <span className="text-sm leading-none">{option.emoji}</span>
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5">
        <label
          htmlFor="replay-reflection"
          className="text-2xs font-semibold uppercase tracking-[0.14em] text-muted"
        >
          {prompt}
        </label>
        <Textarea
          id="replay-reflection"
          value={reflection}
          rows={5}
          maxLength={5000}
          onChange={(event) => setReflection(event.target.value)}
          placeholder="No performance review needed. Just the truth of the day…"
          className="mt-2"
        />
        <div className="mt-1.5 flex items-center justify-between text-2xs text-muted">
          <span>{reflection.trim().length} characters</span>
          <span>Saved privately to your account</span>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <p className="max-w-sm text-2xs leading-relaxed text-muted">
          {isToday
            ? "Tomorrow-you will thank you for the honest note, not the perfect one."
            : "Replaying a past day can soften the story you tell yourself about it."}
        </p>
        <Button onClick={submit} disabled={save.isPending} className="gap-1.5">
          <Save className="size-4" />
          {save.isPending ? "Saving…" : existing ? "Update replay" : "Save replay"}
        </Button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.14em] text-muted">
            <CheckCircle2 className="size-3.5 text-mint" />
            Completed
          </p>
          <div className="mt-2 space-y-1.5">
            {completed.slice(0, 6).map((task) => (
              <p key={task.id} className="flex items-start gap-2 text-xs text-ink-soft">
                <span className="mt-1 size-1.5 shrink-0 rounded-full bg-mint" />
                <span className="line-through decoration-line-strong/60">{task.title}</span>
              </p>
            ))}
            {!completed.length ? (
              <p className="text-xs leading-relaxed text-muted">
                Nothing checked off. Some days are for maintenance.
              </p>
            ) : null}
            {completed.length > 6 ? (
              <p className="text-2xs text-muted">+{completed.length - 6} more</p>
            ) : null}
          </div>
        </div>

        <div>
          <p className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.14em] text-muted">
            <Zap className="size-3.5 text-accent" />
            Focus sessions
          </p>
          <div className="mt-2 space-y-1.5">
            {focusSessions.slice(0, 4).map((session) => (
              <p
                key={session.id}
                className="flex items-center justify-between gap-2 text-xs text-ink-soft"
              >
                <span className="truncate">{session.label}</span>
                <span className="shrink-0 tabular text-2xs text-muted">
                  {Math.round(session.minutes)}m
                </span>
              </p>
            ))}
            {!focusSessions.length ? (
              <p className="text-xs leading-relaxed text-muted">
                No timer run. Focus isn&apos;t the only way to spend a day.
              </p>
            ) : null}
          </div>
        </div>
      </div>

      {isToday ? (
        <p className="mt-5 flex items-center gap-1.5 text-2xs text-muted">
          <Coffee className="size-3.5" />
          {stillOpen} open {stillOpen === 1 ? "task" : "tasks"} can wait until tomorrow. They
          usually do.
        </p>
      ) : dueCount ? (
        <p className="mt-5 text-2xs text-muted">
          {dueCount} task{dueCount === 1 ? "" : "s"} were due that day.
        </p>
      ) : null}
    </section>
  );
}

function ReplayStat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface-muted/40 px-3 py-2.5">
      <span className="flex items-center gap-1 text-2xs font-medium text-muted">
        {icon}
        {label}
      </span>
      <p className="mt-1 text-sm font-semibold tabular text-ink">{value}</p>
    </div>
  );
}
