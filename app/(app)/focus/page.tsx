import type { Metadata } from "next";
import { FocusView } from "@/components/focus/focus-view";

export const metadata: Metadata = {
  title: "Focus",
  description: "A quiet timer for deep, single-task work.",
};

export default async function FocusPage({
  searchParams,
}: {
  searchParams: Promise<{ task?: string }>;
}) {
  const params = await searchParams;
  return <FocusView initialTaskId={params.task ?? ""} />;
}
