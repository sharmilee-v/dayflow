import type { Metadata } from "next";
import { TimelineView } from "@/components/views/timeline-view";

export const metadata: Metadata = {
  title: "Timeline",
  description: "Your tasks in order, from overdue to someday.",
};

export default function TimelinePage() {
  return <TimelineView />;
}
