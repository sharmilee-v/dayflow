import type { Metadata } from "next";
import { TaskBoard } from "@/components/views/task-board";

export const metadata: Metadata = {
  title: "List",
};

export default async function ListPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TaskBoard key={id} view="list" listId={id} />;
}
