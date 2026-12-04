"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import type { Task, TaskList } from "@/lib/types";

export const tasksKey = ["tasks"] as const;
export const listsKey = ["lists"] as const;

export function useTasks() {
  return useQuery({
    queryKey: tasksKey,
    queryFn: async () => {
      const data = await apiFetch<{ tasks: Task[] }>("/api/tasks");
      return data.tasks;
    },
  });
}

export function useLists() {
  return useQuery({
    queryKey: listsKey,
    queryFn: async () => {
      const data = await apiFetch<{ lists: TaskList[] }>("/api/lists");
      return data.lists;
    },
  });
}
