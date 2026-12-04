import type { Task } from "./types";
import { dayKey, isToday, startOfDay } from "./utils";

export const activeTasks = (tasks: Task[]) => tasks.filter((task) => !task.deletedAt);
export const openTasks = (tasks: Task[]) => activeTasks(tasks).filter((task) => task.status !== "done");

export function dueToday(tasks: Task[]) {
  const today = startOfDay(new Date()).getTime();
  return openTasks(tasks).filter((task) => {
    if (!task.dueDate) return false;
    const due = new Date(task.dueDate).getTime();
    return due < today + 86_400_000;
  });
}

export function overdueTasks(tasks: Task[]) {
  const today = startOfDay(new Date()).getTime();
  return openTasks(tasks).filter(
    (task) => task.dueDate && new Date(task.dueDate).getTime() < today,
  );
}

export function completedToday(tasks: Task[]) {
  return tasks.filter((task) => task.completedAt && isToday(task.completedAt));
}

export function computeStreak(tasks: Task[]) {
  const days = new Set(
    tasks.filter((task) => task.completedAt).map((task) => dayKey(task.completedAt as string)),
  );
  if (!days.size) return 0;

  const cursor = startOfDay(new Date());
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);

  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
    if (streak > 3650) break;
  }
  return streak;
}

export interface DayPoint {
  key: string;
  label: string;
  date: Date;
  count: number;
}

export function weeklySeries(tasks: Task[], days = 7): DayPoint[] {
  const counts = new Map<string, number>();
  for (const task of tasks) {
    if (!task.completedAt) continue;
    const key = dayKey(task.completedAt);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const points: DayPoint[] = [];
  const cursor = startOfDay(new Date());
  cursor.setDate(cursor.getDate() - (days - 1));

  for (let index = 0; index < days; index += 1) {
    const key = dayKey(cursor);
    points.push({
      key,
      label: cursor.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2),
      date: new Date(cursor),
      count: counts.get(key) ?? 0,
    });
    cursor.setDate(cursor.getDate() + 1);
  }

  return points;
}

export function viewCounts(tasks: Task[]) {
  const active = activeTasks(tasks);
  const today = startOfDay(new Date()).getTime();
  const weekAhead = today + 8 * 86_400_000;

  const upcoming = active.filter((task) => {
    if (task.status === "done" || !task.dueDate) return false;
    const due = new Date(task.dueDate).getTime();
    return due >= today + 86_400_000 && due < weekAhead;
  });

  return {
    today: dueToday(tasks).length,
    upcoming: upcoming.length,
    all: active.filter((task) => task.status !== "done").length,
    completed: active.filter((task) => task.status === "done").length,
    favorites: active.filter((task) => task.favorite && task.status !== "done").length,
    trash: tasks.filter((task) => task.deletedAt).length,
  };
}
