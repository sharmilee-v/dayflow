import type { Habit } from "./types";
import { dayKey, startOfDay } from "./utils";

export function isActiveDay(habit: Habit, date: Date) {
  if (habit.cadence === "weekdays") {
    const day = date.getDay();
    return day !== 0 && day !== 6;
  }
  return true;
}

export function isCheckedIn(habit: Habit, date: Date) {
  return habit.checkins.includes(dayKey(date));
}

/** Consecutive active days ending today (or yesterday if today isn't checked yet). */
export function habitStreak(habit: Habit, from = new Date()) {
  const checked = new Set(habit.checkins);
  const cursor = startOfDay(from);

  if (!isActiveDay(habit, cursor) || !checked.has(dayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  for (let guard = 0; guard < 3700; guard += 1) {
    if (isActiveDay(habit, cursor)) {
      if (!checked.has(dayKey(cursor))) break;
      streak += 1;
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function currentWeek(weekStartsOn: 0 | 1, from = new Date()) {
  const start = startOfDay(from);
  const day = start.getDay();
  const diff = weekStartsOn === 1 ? (day === 0 ? -6 : 1 - day) : -day;
  start.setDate(start.getDate() + diff);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return date;
  });
}

export function habitWeekCount(habit: Habit, weekStartsOn: 0 | 1, from = new Date()) {
  const days = currentWeek(weekStartsOn, from);
  const checked = new Set(habit.checkins);
  return days.filter((day) => checked.has(dayKey(day))).length;
}

export function habitTarget(habit: Habit) {
  if (habit.targetPerWeek) return habit.targetPerWeek;
  return habit.cadence === "weekdays" ? 5 : 7;
}

export function habitDayState(habit: Habit, date: Date) {
  const today = startOfDay(new Date());
  if (date.getTime() > today.getTime()) return "future" as const;
  if (!isActiveDay(habit, date)) return "rest" as const;
  return isCheckedIn(habit, date) ? ("done" as const) : ("open" as const);
}

export function bestHabitStreak(habits: Habit[]) {
  return habits.reduce((best, habit) => Math.max(best, habitStreak(habit)), 0);
}

export function habitsDoneToday(habits: Habit[]) {
  const today = new Date();
  return habits.filter((habit) => isCheckedIn(habit, today)).length;
}
