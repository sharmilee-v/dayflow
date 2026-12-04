"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LIST_COLORS, LIST_EMOJIS } from "@/lib/constants";
import { useListMutations } from "@/hooks/use-list-mutations";
import { cn } from "@/lib/utils";
import type { TaskList } from "@/lib/types";

export function ListDialog({
  open,
  onOpenChange,
  list,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  list?: TaskList;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogTitle>{list ? "Edit list" : "New list"}</DialogTitle>
        <DialogDescription>
          Group related tasks so your day stays focused.
        </DialogDescription>
        <ListForm list={list} onOpenChange={onOpenChange} />
      </DialogContent>
    </Dialog>
  );
}

function ListForm({
  list,
  onOpenChange,
}: {
  list?: TaskList;
  onOpenChange: (open: boolean) => void;
}) {
  const { create, update, remove } = useListMutations();
  const [name, setName] = useState(list?.name ?? "");
  const [emoji, setEmoji] = useState(list?.emoji ?? "🌱");
  const [color, setColor] = useState(list?.color ?? LIST_COLORS[0].hex);
  const [error, setError] = useState<string | null>(null);

  const pending = create.isPending || update.isPending || remove.isPending;

  const submit = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Give your list a name.");
      return;
    }

    try {
      if (list) {
        await update.mutateAsync({ id: list.id, patch: { name: trimmed, emoji, color } });
      } else {
        await create.mutateAsync({ name: trimmed, emoji, color });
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
              maxLength={40}
              placeholder="e.g. Side project"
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
            {LIST_EMOJIS.map((option) => (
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
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        {list ? (
          <Button
            variant="ghost"
            size="sm"
            className="text-danger hover:bg-danger-soft"
            disabled={pending}
            onClick={async () => {
              await remove.mutateAsync(list);
              onOpenChange(false);
            }}
          >
            <Trash2 className="size-4" />
            Delete
          </Button>
        ) : (
          <span />
        )}

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button size="sm" onClick={submit} disabled={pending}>
            {pending ? "Saving…" : list ? "Save changes" : "Create list"}
          </Button>
        </div>
      </div>
    </>
  );
}
