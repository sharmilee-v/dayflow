"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { TAG_SUGGESTIONS } from "@/lib/constants";

export function TagInput({
  value,
  onChange,
}: {
  value: string[];
  onChange: (tags: string[]) => void;
}) {
  const [draft, setDraft] = useState("");

  const add = (raw: string) => {
    const tag = raw.trim().toLowerCase().replace(/^#/, "").slice(0, 30);
    if (!tag) return;
    if (value.includes(tag) || value.length >= 12) return;
    onChange([...value, tag]);
    setDraft("");
  };

  const remove = (tag: string) => onChange(value.filter((item) => item !== tag));

  const suggestions = TAG_SUGGESTIONS.filter(
    (tag) => !value.includes(tag) && tag.includes(draft.trim().toLowerCase()),
  ).slice(0, 4);

  return (
    <div className="rounded-xl border border-line bg-surface p-2.5">
      <div className="flex flex-wrap items-center gap-1.5">
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-lg bg-accent-soft px-2 py-1 text-xs font-medium text-accent"
          >
            #{tag}
            <button
              type="button"
              onClick={() => remove(tag)}
              aria-label={`Remove ${tag}`}
              className="grid size-3.5 place-items-center rounded-full text-accent/70 hover:bg-accent/15 hover:text-accent"
            >
              <X className="size-3" />
            </button>
          </span>
        ))}

        <div className="flex min-w-[120px] flex-1 items-center gap-1">
          <Plus className="size-3.5 shrink-0 text-muted" />
          <input
            value={draft}
            maxLength={30}
            placeholder={value.length ? "Add tag" : "Add a tag…"}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === ",") {
                event.preventDefault();
                add(draft);
              }
              if (event.key === "Backspace" && !draft && value.length) {
                remove(value[value.length - 1]);
              }
            }}
            className="h-7 w-full bg-transparent text-xs text-ink outline-none placeholder:text-muted/70"
          />
        </div>
      </div>

      {draft ? (
        <div className="mt-2 flex flex-wrap gap-1.5 border-t border-line/70 pt-2">
          {suggestions.length ? (
            suggestions.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  add(tag);
                  setDraft("");
                }}
                className="rounded-md border border-line px-2 py-0.5 text-2xs text-muted transition-colors hover:border-accent/40 hover:text-accent"
              >
                + {tag}
              </button>
            ))
          ) : (
            <button
              type="button"
              onClick={() => add(draft)}
              className="rounded-md border border-line px-2 py-0.5 text-2xs text-muted transition-colors hover:border-accent/40 hover:text-accent"
            >
              + Create “{draft.trim().toLowerCase()}”
            </button>
          )}
          <button
            type="button"
            onClick={() => add(draft)}
            className={cn("ml-auto text-2xs text-accent hover:underline")}
          >
            Add
          </button>
        </div>
      ) : null}
    </div>
  );
}
