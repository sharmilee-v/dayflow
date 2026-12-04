import type { Metadata } from "next";
import { TaskBoard } from "@/components/views/task-board";

export const metadata: Metadata = {
  title: "Completed",
  description: "Everything you've shipped, with receipts.",
};

export default function CompletedPage() {
  return <TaskBoard view="completed" />;
}
