import type { Metadata } from "next";
import { ReplayView } from "@/components/replay/replay-view";

export const metadata: Metadata = {
  title: "Day replay",
  description: "Close the loop on today and watch your progress garden grow.",
};

export default function ReplayPage() {
  return <ReplayView />;
}
