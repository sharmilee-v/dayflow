"use client";

import { useRef, useState } from "react";
import { FileText, ImageIcon, Loader2, Paperclip, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { cn, formatBytes } from "@/lib/utils";
import { MAX_ATTACHMENT_BYTES, MAX_ATTACHMENTS } from "@/lib/constants";
import { useTaskMutations } from "@/hooks/use-task-mutations";
import { apiFetch } from "@/lib/api-client";
import type { Attachment, Task } from "@/lib/types";

export function Attachments({
  task,
  onPatch,
}: {
  task: Task;
  onPatch: (attachments: Attachment[]) => void;
}) {
  const { uploadAttachment } = useTaskMutations();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);

  const remaining = MAX_ATTACHMENTS - task.attachments.length;

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files).slice(0, Math.max(0, remaining));
    const next = [...task.attachments];

    for (const file of list) {
      if (file.size > MAX_ATTACHMENT_BYTES) {
        toast.error(`${file.name} is over 10 MB.`);
        continue;
      }
      try {
        const attachment = await uploadAttachment.mutateAsync(file);
        next.push(attachment);
        onPatch([...next]);
      } catch {
        // hook already surfaced the error
      }
    }
  };

  const remove = async (attachment: Attachment) => {
    setRemoving(attachment.publicId);
    try {
      await apiFetch("/api/upload", {
        method: "DELETE",
        body: JSON.stringify({ publicId: attachment.publicId }),
      });
      onPatch(task.attachments.filter((item) => item.publicId !== attachment.publicId));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't remove that file.");
    } finally {
      setRemoving(null);
    }
  };

  return (
    <div className="space-y-2.5">
      {task.attachments.length ? (
        <div className="grid grid-cols-2 gap-2">
          {task.attachments.map((attachment) => {
            const isImage = attachment.type.startsWith("image/");
            return (
              <div
                key={attachment.publicId}
                className="group relative overflow-hidden rounded-xl border border-line bg-surface"
              >
                {isImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={attachment.url}
                    alt={attachment.name}
                    className="h-24 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-24 items-center justify-center bg-surface-muted">
                    <FileText className="size-8 text-muted" />
                  </div>
                )}
                <div className="flex items-center gap-1.5 px-2 py-1.5">
                  <span className="min-w-0 flex-1 truncate text-2xs text-muted">
                    {attachment.name}
                  </span>
                  <span className="text-2xs text-muted/70">{formatBytes(attachment.size)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => remove(attachment)}
                  disabled={removing === attachment.publicId}
                  aria-label={`Remove ${attachment.name}`}
                  className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-lg bg-black/45 text-white opacity-0 backdrop-blur transition-opacity hover:bg-danger group-hover:opacity-100"
                >
                  {removing === attachment.publicId ? (
                    <Loader2 className="size-3 animate-spin" />
                  ) : (
                    <Trash2 className="size-3" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      ) : null}

      {remaining > 0 ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            void handleFiles(event.dataTransfer.files);
          }}
          className={cn(
            "flex w-full items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-4 text-xs font-medium transition-colors",
            dragging
              ? "border-accent bg-accent-soft text-accent"
              : "border-line-strong text-muted hover:border-accent/50 hover:bg-surface-muted hover:text-ink",
          )}
        >
          {uploadAttachment.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : dragging ? (
            <UploadCloud className="size-4" />
          ) : (
            <Paperclip className="size-4" />
          )}
          {uploadAttachment.isPending
            ? "Uploading…"
            : dragging
              ? "Drop to attach"
              : `Attach images or PDFs (${remaining} left)`}
        </button>
      ) : null}

      <p className="flex items-center gap-1 text-2xs text-muted/80">
        <ImageIcon className="size-3" />
        Up to 5 files · 10 MB each · hosted on Cloudinary
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/avif,application/pdf"
        multiple
        hidden
        onChange={(event) => {
          void handleFiles(event.target.files);
          event.target.value = "";
        }}
      />
    </div>
  );
}
