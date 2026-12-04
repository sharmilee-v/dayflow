import type { Metadata } from "next";
import { HabitsView } from "@/components/habits/habits-view";

export const metadata: Metadata = {
  title: "Habits",
  description: "Small repeated actions that build momentum.",
};

export default function HabitsPage() {
  return <HabitsView />;
}
