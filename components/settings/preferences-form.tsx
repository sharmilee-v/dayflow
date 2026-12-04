"use client";

import { useSyncExternalStore, useState } from "react";
import { useTheme } from "next-themes";
import { Check, Flame, Loader2, Minus, Monitor, Moon, Plus, Save, Sun } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import { useCurrentUser } from "@/components/app/user-context";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/utils";
import type { SessionUser, Theme } from "@/lib/types";

const THEMES: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

const subscribe = () => () => {};

export function PreferencesForm() {
  const { user, setUser } = useCurrentUser();
  const { setTheme } = useTheme();

  const [goal, setGoal] = useState(user?.settings.dailyGoal ?? 5);
  const [confetti, setConfetti] = useState(user?.settings.confetti ?? true);
  const [weekStartsOn, setWeekStartsOn] = useState<0 | 1>(user?.settings.weekStartsOn ?? 1);
  const [focusMinutes, setFocusMinutes] = useState(user?.settings.focusMinutes ?? 25);
  const [breakMinutes, setBreakMinutes] = useState(user?.settings.breakMinutes ?? 5);
  const [capacityMinutes, setCapacityMinutes] = useState(user?.settings.capacityMinutes ?? 240);
  const [mode, setMode] = useState<Theme>(user?.settings.theme ?? "system");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const timezone = useSyncExternalStore(
    subscribe,
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    () => user?.settings.timezone ?? "UTC",
  );

  const pickTheme = (next: Theme) => {
    setMode(next);
    setTheme(next);
  };

  const save = async () => {
    setSaving(true);
    setSaved(false);
    try {
      const data = await apiFetch<{ user: SessionUser }>("/api/me", {
        method: "PATCH",
        body: JSON.stringify({
          settings: {
            theme: mode,
            dailyGoal: goal,
            confetti,
            weekStartsOn,
            timezone,
            focusMinutes,
            breakMinutes,
            capacityMinutes,
          },
        }),
      });
      setUser(data.user);
      setSaved(true);
      toast.success("Preferences saved");
      window.setTimeout(() => setSaved(false), 1800);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't save your preferences.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card
        title="Appearance"
        description="Choose how Dayflow looks and feels on this device."
      >
        <div className="grid gap-2 sm:grid-cols-3">
          {THEMES.map((option) => {
            const Icon = option.icon;
            const active = mode === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => pickTheme(option.value)}
                className={cn(
                  "group flex flex-col items-start gap-3 rounded-2xl border p-3.5 text-left transition-all duration-200",
                  active
                    ? "border-accent/50 bg-accent-soft/60 shadow-soft ring-2 ring-accent/15"
                    : "border-line bg-surface hover:border-line-strong hover:bg-surface-muted",
                )}
              >
                <span
                  className={cn(
                    "grid size-9 place-items-center rounded-xl transition-colors",
                    active ? "bg-accent text-white" : "bg-surface-muted text-muted",
                  )}
                >
                  <Icon className="size-4" />
                </span>
                <span>
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                    {option.label}
                    {active ? <Check className="size-3.5 text-accent" /> : null}
                  </span>
                  <span className="mt-0.5 block text-2xs text-muted">
                    {option.value === "system"
                      ? "Follow your OS"
                      : option.value === "dark"
                        ? "Low light, high focus"
                        : "Warm and bright"}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      <Card
        title="Daily goal"
        description="How many tasks would make today feel like a win?"
        action={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent">
            <Flame className="size-3.5" />
            {goal} / day
          </span>
        }
      >
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="icon-sm"
            aria-label="Decrease daily goal"
            onClick={() => setGoal((value) => Math.max(1, value - 1))}
            disabled={goal <= 1}
          >
            <Minus className="size-4" />
          </Button>

          <div className="flex-1">
            <input
              type="range"
              min={1}
              max={20}
              value={goal}
              onChange={(event) => setGoal(Number(event.target.value))}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-surface-muted accent-[var(--accent)]"
              aria-label="Daily goal"
            />
            <div className="mt-2 flex justify-between text-[10px] text-muted">
              <span>Gentle · 1</span>
              <span>Ambitious · 20</span>
            </div>
          </div>

          <Button
            variant="secondary"
            size="icon-sm"
            aria-label="Increase daily goal"
            onClick={() => setGoal((value) => Math.min(20, value + 1))}
            disabled={goal >= 20}
          >
            <Plus className="size-4" />
          </Button>
        </div>
      </Card>

      <Card
        title="Focus & capacity"
        description="Tune the rhythm of your focus timer and how much deep work a day can hold."
      >
        <div className="space-y-4">
          <Stepper
            label="Focus session"
            description="How long one deep-work block lasts."
            value={focusMinutes}
            min={5}
            max={120}
            step={5}
            onChange={setFocusMinutes}
          />
          <div className="border-t border-line pt-4">
            <Stepper
              label="Short break"
              description="The pause between sessions."
              value={breakMinutes}
              min={1}
              max={60}
              step={1}
              onChange={setBreakMinutes}
            />
          </div>
          <div className="border-t border-line pt-4">
            <Stepper
              label="Daily capacity"
              description="A gentle ceiling for focused work each day."
              value={capacityMinutes}
              min={30}
              max={960}
              step={30}
              onChange={setCapacityMinutes}
            />
          </div>
        </div>
      </Card>

      <Card title="Week & timezone" description="Used for planning, streaks and reminders.">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-ink">Week starts on</p>
              <p className="text-2xs text-muted">Affects calendars and the weekly review.</p>
            </div>
            <Segmented
              value={String(weekStartsOn)}
              onChange={(value) => setWeekStartsOn(value === "0" ? 0 : 1)}
              options={[
                { value: "1", label: "Monday" },
                { value: "0", label: "Sunday" },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <div>
              <p className="text-sm font-medium text-ink">Timezone</p>
              <p className="text-2xs text-muted">Detected from this device.</p>
            </div>
            <span className="rounded-lg border border-line bg-surface-muted px-2.5 py-1 text-xs font-medium text-ink-soft">
              {timezone}
            </span>
          </div>
        </div>
      </Card>

      <Card
        title="Delight"
        description="Small moments of joy when you finish something."
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-ink">Confetti on completion</p>
            <p className="text-2xs text-muted">
              A little burst when you tick a task. Respects reduced motion.
            </p>
          </div>
          <Switch
            checked={confetti}
            onCheckedChange={setConfetti}
            aria-label="Toggle confetti"
          />
        </div>
      </Card>

      <div className="flex items-center justify-end gap-2">
        <Button onClick={save} disabled={saving} className="min-w-32">
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : saved ? (
            <Check className="size-4" />
          ) : (
            <Save className="size-4" />
          )}
          {saving ? "Saving…" : saved ? "Saved" : "Save changes"}
        </Button>
      </div>
    </div>
  );
}

function Stepper({
  label,
  description,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  description: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-ink">{label}</p>
        <p className="text-2xs text-muted">{description}</p>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="icon-sm"
          aria-label={`Decrease ${label}`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - step))}
        >
          <Minus className="size-4" />
        </Button>
        <span className="w-16 text-center text-sm font-semibold tabular text-ink">
          {value} min
        </span>
        <Button
          variant="secondary"
          size="icon-sm"
          aria-label={`Increase ${label}`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + step))}
        >
          <Plus className="size-4" />
        </Button>
      </div>
    </div>
  );
}

function Card({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-line bg-surface p-5 shadow-soft sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-semibold tracking-tight text-ink">{title}</h2>
          {description ? <p className="mt-0.5 text-xs text-muted">{description}</p> : null}
        </div>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}
