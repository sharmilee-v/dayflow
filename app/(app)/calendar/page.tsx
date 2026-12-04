import type { Metadata } from "next";
import { CalendarView } from "@/components/views/calendar-view";

export const metadata: Metadata = {
  title: "Calendar",
  description: "Every due date, laid out in time.",
};

export default function CalendarPage() {
  return <CalendarView />;
}
