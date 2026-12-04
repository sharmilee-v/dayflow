import type { Metadata } from "next";
import { PlanView } from "@/components/plan/plan-view";

export const metadata: Metadata = {
  title: "Plan",
  description: "Reality-check your day, match tasks to your energy, and see what could move.",
};

export default function PlanPage() {
  return <PlanView />;
}
