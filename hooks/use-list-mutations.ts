"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import { listsKey, tasksKey } from "./use-data";
import type { Task, TaskList } from "@/lib/types";

interface Snapshot {
  previous?: TaskList[];
}

export function useListMutations() {
  const queryClient = useQueryClient();

  const snapshot = async (): Promise<TaskList[] | undefined> => {
    await queryClient.cancelQueries({ queryKey: listsKey });
    return queryClient.getQueryData<TaskList[]>(listsKey);
  };

  const create = useMutation({
    mutationFn: (input: { name: string; color: string; emoji: string }) =>
      apiFetch<{ list: TaskList }>("/api/lists", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: ({ list }) => {
      queryClient.setQueryData<TaskList[]>(listsKey, (old) => (old ? [...old, list] : [list]));
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Couldn't create that list.");
    },
  });

  const update = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<Pick<TaskList, "name" | "color" | "emoji" | "order">> }) =>
      apiFetch<{ list: TaskList }>(`/api/lists/${id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      }),
    onMutate: async ({ id, patch }): Promise<Snapshot> => {
      const previous = await snapshot();
      queryClient.setQueryData<TaskList[]>(listsKey, (old) =>
        old?.map((list) => (list.id === id ? { ...list, ...patch } : list)),
      );
      return { previous };
    },
    onSuccess: ({ list }) => {
      queryClient.setQueryData<TaskList[]>(listsKey, (old) =>
        old?.map((item) => (item.id === list.id ? list : item)),
      );
    },
    onError: (error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(listsKey, context.previous);
      toast.error(error instanceof Error ? error.message : "Couldn't update that list.");
    },
  });

  const remove = useMutation({
    mutationFn: (list: TaskList) =>
      apiFetch(`/api/lists/${list.id}`, { method: "DELETE" }),
    onMutate: async (list): Promise<Snapshot> => {
      const previous = await snapshot();
      queryClient.setQueryData<TaskList[]>(listsKey, (old) =>
        old?.filter((item) => item.id !== list.id),
      );
      queryClient.setQueryData<Task[]>(tasksKey, (old) =>
        old?.map((task) => (task.listId === list.id ? { ...task, listId: null } : task)),
      );
      return { previous };
    },
    onError: (error, _list, context) => {
      if (context?.previous) queryClient.setQueryData(listsKey, context.previous);
      toast.error(error instanceof Error ? error.message : "Couldn't delete that list.");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tasksKey });
    },
  });

  return { create, update, remove };
}
