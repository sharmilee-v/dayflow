import type { Metadata } from "next";
import { TaskBoard } from "@/components/views/task-board";

export const metadata: Metadata = {
  title: "Today",
  description: "Your day at a glance — what's due, what's overdue, and what you've finished.",
};

export default function TodayPage() {
  return <TaskBoard view="today" />;
}
