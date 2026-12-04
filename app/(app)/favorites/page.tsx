import type { Metadata } from "next";
import { TaskBoard } from "@/components/views/task-board";

export const metadata: Metadata = {
  title: "Favorites",
  description: "The tasks you starred, always within reach.",
};

export default function FavoritesPage() {
  return <TaskBoard view="favorites" />;
}
