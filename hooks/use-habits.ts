"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import type { Habit, HabitInput } from "@/lib/types";

export const habitsKey = ["habits"] as const;

export function useHabits() {
  return useQuery({
    queryKey: habitsKey,
    queryFn: async () => {
      const data = await apiFetch<{ habits: Habit[] }>("/api/habits");
      return data.habits;
    },
  });
}

interface HabitSnapshot {
  previous?: Habit[];
}

export function useHabitMutations() {
  const queryClient = useQueryClient();

  const snapshot = async (): Promise<Habit[] | undefined> => {
    await queryClient.cancelQueries({ queryKey: habitsKey });
    return queryClient.getQueryData<Habit[]>(habitsKey);
  };

  const replace = (habit: Habit) => {
    queryClient.setQueryData<Habit[]>(habitsKey, (old) =>
      old?.map((item) => (item.id === habit.id ? habit : item)),
    );
  };

  const create = useMutation({
    mutationFn: (input: HabitInput) =>
      apiFetch<{ habit: Habit }>("/api/habits", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: ({ habit }) => {
      queryClient.setQueryData<Habit[]>(habitsKey, (old) => (old ? [...old, habit] : [habit]));
      toast.success("Habit created", { description: "Small steps, repeated." });
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Couldn't create that habit.");
    },
  });

  const update = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<HabitInput> }) =>
      apiFetch<{ habit: Habit }>(`/api/habits/${id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      }),
    onMutate: async ({ id, patch }): Promise<HabitSnapshot> => {
      const previous = await snapshot();
      queryClient.setQueryData<Habit[]>(habitsKey, (old) =>
        old?.map((habit) => (habit.id === id ? { ...habit, ...patch } : habit)),
      );
      return { previous };
    },
    onSuccess: ({ habit }) => replace(habit),
    onError: (error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(habitsKey, context.previous);
      toast.error(error instanceof Error ? error.message : "Couldn't update that habit.");
    },
  });

  const toggle = useMutation({
    mutationFn: ({ id, date }: { id: string; date: string }) =>
      apiFetch<{ habit: Habit }>(`/api/habits/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ date }),
      }),
    onMutate: async ({ id, date }): Promise<HabitSnapshot> => {
      const previous = await snapshot();
      queryClient.setQueryData<Habit[]>(habitsKey, (old) =>
        old?.map((habit) => {
          if (habit.id !== id) return habit;
          const has = habit.checkins.includes(date);
          const checkins = has
            ? habit.checkins.filter((value) => value !== date)
            : [...habit.checkins, date].sort();
          return { ...habit, checkins };
        }),
      );
      return { previous };
    },
    onSuccess: ({ habit }) => replace(habit),
    onError: (error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(habitsKey, context.previous);
      toast.error(error instanceof Error ? error.message : "Couldn't save that check-in.");
    },
  });

  const remove = useMutation({
    mutationFn: (habit: Habit) =>
      apiFetch(`/api/habits/${habit.id}`, { method: "DELETE" }),
    onMutate: async (habit): Promise<HabitSnapshot> => {
      const previous = await snapshot();
      queryClient.setQueryData<Habit[]>(habitsKey, (old) =>
        old?.filter((item) => item.id !== habit.id),
      );
      return { previous };
    },
    onError: (error, _habit, context) => {
      if (context?.previous) queryClient.setQueryData(habitsKey, context.previous);
      toast.error(error instanceof Error ? error.message : "Couldn't delete that habit.");
    },
    onSuccess: () => toast.success("Habit deleted"),
  });

  return { create, update, toggle, remove };
}
