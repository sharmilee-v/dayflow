"use client";

import { useEffect } from "react";
import { openCommand, openNewTask } from "@/lib/events";

export function useHotkeys() {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        !!target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (typing) return;

      if (event.key === "n" || event.key === "N") {
        event.preventDefault();
        openNewTask();
        return;
      }

      if (event.key === "/") {
        event.preventDefault();
        openCommand();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
