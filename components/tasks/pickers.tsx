"use client";

import { useState } from "react";
import { CalendarDays, Check, ChevronDown, Flag, Inbox, X } from "lucide-react";
import { addDays, format } from "date-fns";
import { cn, toDateInput, toTimeInput } from "@/lib/utils";
import { PRIORITY_META, PRIORITY_ORDER } from "@/lib/constants";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import type { Priority, TaskList } from "@/lib/types";

export function PriorityPicker({
  value,
  onChange,
  compact = false,
}: {
  value: Priority;
  onChange: (priority: Priority) => void;
  compact?: boolean;
}) {
  const meta = PRIORITY_META[value];
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink-soft transition-colors hover:border-line-strong hover:bg-surface-muted",
            compact ? "h-7" : "h-8",
          )}
        >
          <span className={cn("size-2 rounded-full", meta.dot)} />
          {meta.label}
          <ChevronDown className="size-3 text-muted" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-44 p-1.5">
        {PRIORITY_ORDER.map((priority) => (
          <button
            key={priority}
            type="button"
            onClick={() => onChange(priority)}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink"
          >
            <span className={cn("size-2 rounded-full", PRIORITY_META[priority].dot)} />
            <span className="flex-1 text-left">{PRIORITY_META[priority].label}</span>
            {value === priority ? <Check className="size-3.5 text-accent" /> : null}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}

export function ListPicker({
  value,
  lists,
  onChange,
  compact = false,
}: {
  value: string | null;
  lists: TaskList[];
  onChange: (listId: string | null) => void;
  compact?: boolean;
}) {
  const current = lists.find((list) => list.id === value);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex max-w-[170px] items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink-soft transition-colors hover:border-line-strong hover:bg-surface-muted",
            compact ? "h-7" : "h-8",
          )}
        >
          {current ? (
            <span className="text-[13px] leading-none">{current.emoji}</span>
          ) : (
            <Inbox className="size-3.5 text-muted" />
          )}
          <span className="truncate">{current?.name ?? "Inbox"}</span>
          <ChevronDown className="size-3 shrink-0 text-muted" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-52 p-1.5">
        <button
          type="button"
          onClick={() => onChange(null)}
          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink"
        >
          <Inbox className="size-4 text-muted" />
          <span className="flex-1 text-left">Inbox</span>
          {value === null ? <Check className="size-3.5 text-accent" /> : null}
        </button>
        {lists.map((list) => (
          <button
            key={list.id}
            type="button"
            onClick={() => onChange(list.id)}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink"
          >
            <span className="text-sm leading-none">{list.emoji}</span>
            <span className="flex-1 truncate text-left">{list.name}</span>
            {value === list.id ? <Check className="size-3.5 text-accent" /> : null}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}

export function DuePicker({
  value,
  onChange,
  compact = false,
}: {
  value: string | null;
  onChange: (value: string | null) => void;
  compact?: boolean;
}) {
  const label = value ? format(new Date(value), "MMM d, h:mm a") : "Due date";

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors",
            value
              ? "border-accent/30 bg-accent-soft text-accent"
              : "border-line bg-surface text-ink-soft hover:border-line-strong hover:bg-surface-muted",
            compact ? "h-7" : "h-8",
          )}
        >
          <CalendarDays className="size-3.5" />
          {label}
          {value ? (
            <span
              role="button"
              tabIndex={0}
              aria-label="Clear due date"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onChange(null);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  onChange(null);
                }
              }}
              className="-mr-0.5 ml-0.5 grid size-4 place-items-center rounded-full text-accent/70 hover:bg-accent/15 hover:text-accent"
            >
              <X className="size-3" />
            </span>
          ) : null}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-64 space-y-3">
        <DueFields key={value ?? "none"} value={value} onChange={onChange} />
      </PopoverContent>
    </Popover>
  );
}

function DueFields({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  const [date, setDate] = useState(toDateInput(value));
  const [time, setTime] = useState(toTimeInput(value) || "17:00");

  const apply = (nextDate: string, nextTime: string) => {
    if (!nextDate) {
      onChange(null);
      return;
    }
    const parsed = new Date(`${nextDate}T${nextTime || "17:00"}:00`);
    if (Number.isNaN(parsed.getTime())) return;
    onChange(parsed.toISOString());
  };

  const setQuick = (target: Date) => {
    const nextDate = toDateInput(target.toISOString());
    setDate(nextDate);
    apply(nextDate, time);
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <input
          type="date"
          value={date}
          onChange={(event) => {
            setDate(event.target.value);
            apply(event.target.value, time);
          }}
          className="h-9 rounded-lg border border-line bg-surface px-2 text-xs text-ink outline-none focus:border-accent"
        />
        <input
          type="time"
          value={time}
          onChange={(event) => {
            setTime(event.target.value);
            apply(date, event.target.value);
          }}
          className="h-9 rounded-lg border border-line bg-surface px-2 text-xs text-ink outline-none focus:border-accent"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        <QuickChip onClick={() => setQuick(new Date())} label="Today" />
        <QuickChip onClick={() => setQuick(addDays(new Date(), 1))} label="Tomorrow" />
        <QuickChip onClick={() => setQuick(addDays(new Date(), 7))} label="Next week" />
        <QuickChip
          onClick={() => {
            setDate("");
            onChange(null);
          }}
          label="Clear"
        />
      </div>

      <div className="flex items-center justify-between border-t border-line pt-2.5">
        <span className="flex items-center gap-1.5 text-2xs text-muted">
          <Flag className="size-3" />
          Saved instantly
        </span>
        <Button variant="ghost" size="sm" onClick={() => onChange(null)}>
          Remove
        </Button>
      </div>
    </>
  );
}

function QuickChip({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg border border-line bg-surface px-2 py-1 text-2xs font-medium text-muted transition-colors hover:border-accent/40 hover:text-accent"
    >
      {label}
    </button>
  );
}
