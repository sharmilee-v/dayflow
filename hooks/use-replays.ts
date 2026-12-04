"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import type { DayReplay } from "@/lib/types";

export const replaysKey = ["replays"] as const;

export function useReplays() {
  return useQuery({
    queryKey: replaysKey,
    queryFn: async () => {
      const data = await apiFetch<{ replays: DayReplay[] }>("/api/replays");
      return data.replays;
    },
  });
}

export function useReplayMutation() {
  const queryClient = useQueryClient();

  const save = useMutation({
    mutationFn: (input: { date: string; reflection: string; mood: string | null }) =>
      apiFetch<{ replay: DayReplay }>("/api/replays", {
        method: "PUT",
        body: JSON.stringify(input),
      }),
    onSuccess: ({ replay }) => {
      queryClient.setQueryData<DayReplay[]>(replaysKey, (old) => {
        if (!old) return [replay];
        const without = old.filter((item) => item.date !== replay.date);
        return [replay, ...without].sort((a, b) => b.date.localeCompare(a.date));
      });
      toast.success("Replay saved", { description: "A small record of a real day." });
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Couldn't save that replay.");
    },
  });

  return { save };
}
