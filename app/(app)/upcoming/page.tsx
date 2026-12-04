import type { Metadata } from "next";
import { TaskBoard } from "@/components/views/task-board";

export const metadata: Metadata = {
  title: "Upcoming",
  description: "The next two weeks, mapped out day by day.",
};

export default function UpcomingPage() {
  return <TaskBoard view="upcoming" />;
}
