import { format } from "date-fns";
import { startOfDay } from "./utils";

export interface DueInfo {
  label: string;
  overdue: boolean;
  isToday: boolean;
  time: string;
}

export function describeDue(value: string, done = false): DueInfo {
  const date = new Date(value);
  const now = new Date();
  const days = Math.round(
    (startOfDay(date).getTime() - startOfDay(now).getTime()) / 86_400_000,
  );
  const time = format(date, "h:mm a");

  let label: string;
  if (days === 0) label = `Today, ${time}`;
  else if (days === 1) label = `Tomorrow, ${time}`;
  else if (days === -1) label = `Yesterday, ${time}`;
  else if (days < 0) label = `${format(date, "MMM d")}, ${time}`;
  else if (days < 7) label = `${format(date, "EEE")}, ${time}`;
  else if (date.getFullYear() === now.getFullYear()) label = format(date, "MMM d");
  else label = format(date, "MMM d, yyyy");

  return {
    label,
    overdue: !done && date.getTime() < now.getTime(),
    isToday: days === 0,
    time,
  };
}

export function formatDayTitle(date: Date) {
  const now = new Date();
  const days = Math.round(
    (startOfDay(date).getTime() - startOfDay(now).getTime()) / 86_400_000,
  );
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  return format(date, "EEEE, MMM d");
}

export function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 5) return "Still up";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  if (hour < 22) return "Good evening";
  return "Late night";
}

export function longDate(date = new Date()) {
  return format(date, "EEEE, MMMM d");
}

export function formatMinutes(total: number) {
  const minutes = Math.max(0, Math.round(total));
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}
