import type { Metadata } from "next";
import { TaskBoard } from "@/components/views/task-board";

export const metadata: Metadata = {
  title: "Trash",
  description: "Deleted tasks rest here until you clear them for good.",
};

export default function TrashPage() {
  return <TaskBoard view="trash" />;
}
