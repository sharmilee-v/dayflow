"use client";

import { useEffect, useRef, useState } from "react";
import { CornerDownLeft, Plus, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Kbd } from "@/components/ui/kbd";
import { Button } from "@/components/ui/button";
import { useTaskMutations } from "@/hooks/use-task-mutations";
import { useLists } from "@/hooks/use-data";
import { TEMPO_EVENTS } from "@/lib/events";
import { DuePicker, ListPicker, PriorityPicker } from "./pickers";
import type { Priority } from "@/lib/types";

export function TaskComposer({ defaultListId = null }: { defaultListId?: string | null }) {
  const { create } = useTaskMutations();
  const { data: lists } = useLists();
  const inputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState<string | null>(null);
  const [listId, setListId] = useState<string | null>(defaultListId);

  useEffect(() => {
    const handler = () => {
      setExpanded(true);
      inputRef.current?.focus();
      inputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    };
    window.addEventListener(TEMPO_EVENTS.newTask, handler);
    return () => window.removeEventListener(TEMPO_EVENTS.newTask, handler);
  }, []);

  const submit = async () => {
    const value = title.trim();
    if (!value) {
      inputRef.current?.focus();
      return;
    }

    setTitle("");
    setExpanded(false);
    try {
      const created = await create.mutateAsync({
        title: value,
        priority,
        dueDate,
        listId,
        status: "todo",
      });
      if (created) {
        setPriority("medium");
        setDueDate(null);
        setListId(defaultListId);
        toast.success("Task added", { description: value });
        inputRef.current?.focus();
      }
    } catch {
      setTitle(value);
      setExpanded(true);
      inputRef.current?.focus();
    }
  };

  return (
    <div
      className={cn(
        "relative rounded-2xl border bg-surface/85 shadow-soft transition-all duration-300",
        expanded ? "border-accent/40 ring-4 ring-accent/8" : "border-line hover:border-line-strong",
      )}
    >
      <div className="flex items-center gap-3 px-4">
        <span
          className={cn(
            "grid size-7 shrink-0 place-items-center rounded-lg transition-colors",
            expanded ? "bg-accent-soft text-accent" : "bg-surface-muted text-muted",
          )}
        >
          <Plus className="size-4" strokeWidth={2.5} />
        </span>

        <input
          ref={inputRef}
          value={title}
          maxLength={240}
          placeholder="Add a task…  try “Draft the launch email”"
          onChange={(event) => setTitle(event.target.value)}
          onFocus={() => setExpanded(true)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              void submit();
            }
            if (event.key === "Escape") {
              setTitle("");
              setExpanded(false);
              inputRef.current?.blur();
            }
          }}
          className="h-14 w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted/70"
        />

        {title.trim() ? (
          <Button size="sm" onClick={submit} disabled={create.isPending} className="shrink-0">
            <CornerDownLeft className="size-3.5" />
            Add
          </Button>
        ) : (
          <span className="hidden shrink-0 items-center gap-1 text-2xs text-muted sm:flex">
            <Kbd>N</Kbd>
            quick add
          </span>
        )}
      </div>

      {expanded ? (
        <div className="flex flex-wrap items-center gap-2 border-t border-line/70 px-4 py-2.5">
          <PriorityPicker value={priority} onChange={setPriority} compact />
          <DuePicker value={dueDate} onChange={setDueDate} compact />
          <ListPicker value={listId} lists={lists ?? []} onChange={setListId} compact />

          <span className="ml-auto hidden items-center gap-1 text-2xs text-muted sm:flex">
            <Sparkles className="size-3 text-accent" />
            Press Enter to add
          </span>
        </div>
      ) : null}
    </div>
  );
}
