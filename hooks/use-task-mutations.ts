"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import { tasksKey } from "./use-data";
import type { Attachment, Task, TaskInput, TaskPatch } from "@/lib/types";

interface Snapshot {
  previous?: Task[];
}

export function useTaskMutations() {
  const queryClient = useQueryClient();

  const snapshot = async (): Promise<Task[] | undefined> => {
    await queryClient.cancelQueries({ queryKey: tasksKey });
    return queryClient.getQueryData<Task[]>(tasksKey);
  };

  const patchCache = (id: string, patch: Partial<Task>) => {
    queryClient.setQueryData<Task[]>(tasksKey, (old) =>
      old?.map((task) => (task.id === id ? { ...task, ...patch } : task)),
    );
  };

  const replaceTask = (task: Task) => {
    queryClient.setQueryData<Task[]>(tasksKey, (old) =>
      old?.map((item) => (item.id === task.id ? task : item)),
    );
  };

  const create = useMutation({
    mutationFn: (input: TaskInput & { attachments?: Attachment[] }) =>
      apiFetch<{ task: Task }>("/api/tasks", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: ({ task }) => {
      queryClient.setQueryData<Task[]>(tasksKey, (old) => (old ? [task, ...old] : [task]));
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Couldn't add that task.");
    },
  });

  const update = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: TaskPatch }) =>
      apiFetch<{ task: Task }>(`/api/tasks/${id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      }),
    onMutate: async ({ id, patch }): Promise<Snapshot> => {
      const previous = await snapshot();
      patchCache(id, { ...patch, updatedAt: new Date().toISOString() } as Partial<Task>);
      return { previous };
    },
    onSuccess: ({ task }) => replaceTask(task),
    onError: (error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(tasksKey, context.previous);
      toast.error(error instanceof Error ? error.message : "Couldn't save that change.");
    },
  });

  const toggle = useMutation({
    mutationFn: (task: Task) => {
      const nextStatus = task.status === "done" ? "todo" : "done";
      return apiFetch<{ task: Task }>(`/api/tasks/${task.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
    },
    onMutate: async (task): Promise<Snapshot> => {
      const previous = await snapshot();
      const done = task.status !== "done";
      patchCache(task.id, {
        status: done ? "done" : "todo",
        completedAt: done ? new Date().toISOString() : null,
      });
      return { previous };
    },
    onSuccess: ({ task }) => replaceTask(task),
    onError: (error, _task, context) => {
      if (context?.previous) queryClient.setQueryData(tasksKey, context.previous);
      toast.error(error instanceof Error ? error.message : "Couldn't update that task.");
    },
  });

  const remove = useMutation({
    mutationFn: (task: Task) =>
      apiFetch<{ task: Task }>(`/api/tasks/${task.id}`, { method: "DELETE" }),
    onMutate: async (task): Promise<Snapshot> => {
      const previous = await snapshot();
      patchCache(task.id, { deletedAt: new Date().toISOString() });
      return { previous };
    },
    onError: (error, _task, context) => {
      if (context?.previous) queryClient.setQueryData(tasksKey, context.previous);
      toast.error(error instanceof Error ? error.message : "Couldn't move that task to trash.");
    },
  });

  const purge = useMutation({
    mutationFn: (task: Task) =>
      apiFetch(`/api/tasks/${task.id}?permanent=true`, { method: "DELETE" }),
    onMutate: async (task): Promise<Snapshot> => {
      const previous = await snapshot();
      queryClient.setQueryData<Task[]>(tasksKey, (old) => old?.filter((item) => item.id !== task.id));
      return { previous };
    },
    onError: (error, _task, context) => {
      if (context?.previous) queryClient.setQueryData(tasksKey, context.previous);
      toast.error(error instanceof Error ? error.message : "Couldn't delete that task.");
    },
  });

  const bulk = useMutation({
    mutationFn: (input: {
      action: "complete" | "uncomplete" | "delete" | "restore" | "purge" | "move" | "priority";
      ids: string[];
      listId?: string | null;
      priority?: Task["priority"];
    }) =>
      apiFetch<{ ok: true; count: number }>("/api/tasks/bulk", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onMutate: async (input): Promise<Snapshot> => {
      const previous = await snapshot();
      const ids = new Set(input.ids);
      const stamp = new Date().toISOString();

      queryClient.setQueryData<Task[]>(tasksKey, (old) => {
        if (!old) return old;
        if (input.action === "purge") {
          return old.filter((task) => !ids.has(task.id));
        }
        return old.map((task) => {
          if (!ids.has(task.id)) return task;
          switch (input.action) {
            case "complete":
              return { ...task, status: "done" as const, completedAt: stamp, updatedAt: stamp };
            case "uncomplete":
              return { ...task, status: "todo" as const, completedAt: null, updatedAt: stamp };
            case "delete":
              return { ...task, deletedAt: stamp, updatedAt: stamp };
            case "restore":
              return { ...task, deletedAt: null, updatedAt: stamp };
            case "move":
              return { ...task, listId: input.listId ?? null, updatedAt: stamp };
            case "priority":
              return { ...task, priority: input.priority ?? task.priority, updatedAt: stamp };
            default:
              return task;
          }
        });
      });
      return { previous };
    },
    onError: (error, _input, context) => {
      if (context?.previous) queryClient.setQueryData(tasksKey, context.previous);
      toast.error(error instanceof Error ? error.message : "Couldn't update those tasks.");
    },
  });

  const reorder = useMutation({
    mutationFn: (items: { id: string; order: number; listId?: string | null }[]) =>
      apiFetch("/api/tasks/reorder", {
        method: "POST",
        body: JSON.stringify({ items }),
      }),
    onMutate: async (items): Promise<Snapshot> => {
      const previous = await snapshot();
      const lookup = new Map(items.map((item) => [item.id, item]));
      queryClient.setQueryData<Task[]>(tasksKey, (old) =>
        old?.map((task) => {
          const next = lookup.get(task.id);
          if (!next) return task;
          return {
            ...task,
            order: next.order,
            listId: next.listId !== undefined ? next.listId : task.listId,
          };
        }),
      );
      return { previous };
    },
    onError: (error, _items, context) => {
      if (context?.previous) queryClient.setQueryData(tasksKey, context.previous);
      toast.error(error instanceof Error ? error.message : "Couldn't reorder your tasks.");
    },
  });

  const uploadAttachment = useMutation({
    mutationFn: async (file: File) => {
      const form = new FormData();
      form.append("file", file);
      form.append("kind", "attachment");
      const data = await apiFetch<{ attachment: Attachment }>("/api/upload", {
        method: "POST",
        body: form,
      });
      return data.attachment;
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Couldn't upload that file.");
    },
  });

  return {
    create,
    update,
    toggle,
    remove,
    purge,
    bulk,
    reorder,
    uploadAttachment,
    patchCache,
  };
}
