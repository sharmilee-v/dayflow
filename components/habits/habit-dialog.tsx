"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Segmented } from "@/components/ui/segmented";
import { HABIT_EMOJIS, LIST_COLORS } from "@/lib/constants";
import { useHabitMutations } from "@/hooks/use-habits";
import { cn } from "@/lib/utils";
import type { Habit, HabitCadence } from "@/lib/types";

export function HabitDialog({
  open,
  onOpenChange,
  habit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  habit?: Habit;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogTitle>{habit ? "Edit habit" : "New habit"}</DialogTitle>
        <DialogDescription>
          Small, repeatable actions. That&apos;s where momentum comes from.
        </DialogDescription>
        <HabitForm habit={habit} onOpenChange={onOpenChange} />
      </DialogContent>
    </Dialog>
  );
}

function HabitForm({
  habit,
  onOpenChange,
}: {
  habit?: Habit;
  onOpenChange: (open: boolean) => void;
}) {
  const { create, update } = useHabitMutations();
  const [name, setName] = useState(habit?.name ?? "");
  const [emoji, setEmoji] = useState(habit?.emoji ?? HABIT_EMOJIS[0]);
  const [color, setColor] = useState(habit?.color ?? LIST_COLORS[0].hex);
  const [cadence, setCadence] = useState<HabitCadence>(habit?.cadence ?? "daily");
  const [target, setTarget] = useState(
    habit?.targetPerWeek ?? (habit?.cadence === "weekdays" ? 5 : 7),
  );
  const [error, setError] = useState<string | null>(null);

  const pending = create.isPending || update.isPending;

  const pickCadence = (value: HabitCadence) => {
    setCadence(value);
    setTarget(value === "weekdays" ? 5 : 7);
  };

  const submit = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Give your habit a name.");
      return;
    }

    try {
      if (habit) {
        await update.mutateAsync({
          id: habit.id,
          patch: { name: trimmed, emoji, color, cadence, targetPerWeek: target },
        });
      } else {
        await create.mutateAsync({
          name: trimmed,
          emoji,
          color,
          cadence,
          targetPerWeek: target,
        });
      }
      onOpenChange(false);
    } catch {
      // toast handled by mutation hooks
    }
  };

  return (
    <>
      <div className="mt-5 space-y-5">
        <div className="flex items-center gap-3">
          <span
            className="grid size-12 shrink-0 place-items-center rounded-2xl border border-line text-2xl"
            style={{ backgroundColor: `${color}1f` }}
          >
            {emoji}
          </span>
          <div className="flex-1">
            <Input
              autoFocus
              value={name}
              maxLength={60}
              placeholder="e.g. Read 20 pages"
              onChange={(event) => {
                setName(event.target.value);
                setError(null);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") submit();
              }}
            />
            {error ? <p className="mt-1.5 text-xs text-danger">{error}</p> : null}
          </div>
        </div>

        <div>
          <p className="mb-2 text-2xs font-semibold uppercase tracking-[0.14em] text-muted">Emoji</p>
          <div className="flex flex-wrap gap-1.5">
            {HABIT_EMOJIS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setEmoji(option)}
                className={cn(
                  "grid size-9 place-items-center rounded-xl border text-lg transition-all",
                  emoji === option
                    ? "border-accent bg-accent-soft shadow-soft"
                    : "border-line hover:border-line-strong hover:bg-surface-muted",
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-2xs font-semibold uppercase tracking-[0.14em] text-muted">Color</p>
          <div className="flex flex-wrap gap-2">
            {LIST_COLORS.map((option) => (
              <button
                key={option.hex}
                type="button"
                aria-label={option.name}
                onClick={() => setColor(option.hex)}
                className={cn(
                  "size-7 rounded-full border-2 transition-transform hover:scale-110",
                  color === option.hex ? "border-ink" : "border-transparent",
                )}
                style={{ backgroundColor: option.hex }}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface-muted/60 px-3.5 py-3">
          <div>
            <p className="text-sm font-medium text-ink">Cadence</p>
            <p className="text-2xs text-muted">When should this happen?</p>
          </div>
          <Segmented
            size="sm"
            value={cadence}
            onChange={pickCadence}
            options={[
              { value: "daily", label: "Every day" },
              { value: "weekdays", label: "Weekdays" },
            ]}
          />
        </div>

        <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface-muted/60 px-3.5 py-3">
          <div>
            <p className="text-sm font-medium text-ink">Weekly target</p>
            <p className="text-2xs text-muted">A gentle bar to clear.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="icon-sm"
              aria-label="Decrease target"
              disabled={target <= 1}
              onClick={() => setTarget((value) => Math.max(1, value - 1))}
            >
              <Minus className="size-3.5" />
            </Button>
            <span className="w-8 text-center text-sm font-semibold tabular text-ink">{target}</span>
            <Button
              variant="secondary"
              size="icon-sm"
              aria-label="Increase target"
              disabled={target >= 7}
              onClick={() => setTarget((value) => Math.min(7, value + 1))}
            >
              <Plus className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-end gap-2">
        <Button variant="secondary" size="sm" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button size="sm" onClick={submit} disabled={pending}>
          {pending ? "Saving…" : habit ? "Save changes" : "Create habit"}
        </Button>
      </div>
    </>
  );
}
