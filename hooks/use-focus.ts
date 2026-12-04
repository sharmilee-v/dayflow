"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import type { FocusSession } from "@/lib/types";

export const focusKey = ["focus"] as const;

export function useFocusSessions() {
  return useQuery({
    queryKey: focusKey,
    queryFn: async () => {
      const data = await apiFetch<{ sessions: FocusSession[] }>("/api/focus");
      return data.sessions;
    },
  });
}

export function useFocusMutations() {
  const queryClient = useQueryClient();

  const save = useMutation({
    mutationFn: (input: {
      taskId?: string | null;
      label?: string;
      minutes: number;
      mode?: "focus" | "break";
      startedAt?: string;
      endedAt?: string;
    }) =>
      apiFetch<{ session: FocusSession }>("/api/focus", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: ({ session }) => {
      queryClient.setQueryData<FocusSession[]>(focusKey, (old) =>
        old ? [session, ...old] : [session],
      );
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Couldn't save that session.");
    },
  });

  return { save };
}
