import type { Metadata } from "next";
import { TaskBoard } from "@/components/views/task-board";

export const metadata: Metadata = {
  title: "All tasks",
  description: "Everything that's still open, in one place.",
};

export default function AllTasksPage() {
  return <TaskBoard view="all" />;
}
