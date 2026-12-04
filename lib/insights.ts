import type { Energy, FocusSession, Habit, Task } from "./types";
import { habitStreak } from "./habits";
import { dayKey, startOfDay } from "./utils";

export function isOpenTask(task: Task) {
  return !task.deletedAt && task.status !== "done";
}

export function estimateMinutes(tasks: Task[]) {
  return tasks.reduce((sum, task) => sum + (task.estimate ?? 0), 0);
}

export function tasksDueOn(tasks: Task[], date: Date) {
  const key = dayKey(date);
  return tasks.filter(
    (task) => isOpenTask(task) && task.dueDate && dayKey(task.dueDate) === key,
  );
}

export function overdueOpen(tasks: Task[], today = new Date()) {
  const start = startOfDay(today).getTime();
  return tasks.filter(
    (task) =>
      isOpenTask(task) &&
      task.dueDate !== null &&
      new Date(task.dueDate).getTime() < start,
  );
}

export type RealityVerdict = "clear" | "balanced" | "tight" | "over";

export interface RealityCheck {
  dueToday: Task[];
  overdue: Task[];
  estimate: number;
  capacity: number;
  remaining: number;
  diff: number;
  percent: number;
  verdict: RealityVerdict;
  headline: string;
  detail: string;
}

export function realityCheck(tasks: Task[], capacity: number): RealityCheck {
  const today = new Date();
  const dueToday = tasksDueOn(tasks, today);
  const overdue = overdueOpen(tasks, today);
  const pending = [...dueToday, ...overdue];
  const estimate = estimateMinutes(pending);
  const cap = Math.max(1, capacity);
  const percent = Math.round((estimate / cap) * 100);
  const diff = estimate - cap;

  let verdict: RealityVerdict = "clear";
  if (estimate > cap) verdict = "over";
  else if (percent >= 75) verdict = "tight";
  else if (percent >= 35) verdict = "balanced";

  const headline =
    verdict === "clear"
      ? "Room to breathe"
      : verdict === "balanced"
        ? "A realistic day"
        : verdict === "tight"
          ? "Full but doable"
          : "More than a day holds";

  const detail =
    verdict === "clear"
      ? "Nothing heavy on the calendar. Use the space for something that matters."
      : verdict === "balanced"
        ? "Your estimates fit inside the day with a little slack."
        : verdict === "tight"
          ? "You're using most of today's capacity. Protect a buffer."
          : `${Math.round(diff)} minutes over capacity. Something has to move — and that's allowed.`;

  return { dueToday, overdue, estimate, capacity: cap, remaining: cap - estimate, diff, percent, verdict, headline, detail };
}

export interface MentalLoadDriver {
  key: string;
  label: string;
  detail: string;
  points: number;
}

export type LoadBand = "light" | "steady" | "heavy" | "overloaded";

export interface MentalLoad {
  score: number;
  band: LoadBand;
  label: string;
  note: string;
  open: number;
  overdue: number;
  deep: number;
  drivers: MentalLoadDriver[];
}

const priorityWeight = (task: Task) =>
  task.priority === "urgent" ? 8 : task.priority === "high" ? 5 : task.priority === "medium" ? 2 : 0;

export function mentalLoad(tasks: Task[]): MentalLoad {
  const today = new Date();
  const open = tasks.filter(isOpenTask);
  const overdue = overdueOpen(open, today);
  const dueToday = tasksDueOn(open, today);
  const deep = open.filter((task) => task.energy === "deep");
  const undated = open.filter((task) => !task.dueDate);
  const pressing = open.filter(
    (task) => task.priority === "urgent" || task.priority === "high",
  );

  const overduePoints = Math.min(28, overdue.length * 7);
  const pressingPoints = Math.min(22, pressing.reduce((sum, task) => sum + priorityWeight(task), 0));
  const todayPoints = Math.min(18, dueToday.length * 3);
  const deepPoints = Math.min(16, deep.length * 2);
  const undatedPoints = Math.min(10, undated.length);
  const volumePoints = Math.min(12, Math.max(0, open.length - 10));

  const raw =
    overduePoints + pressingPoints + todayPoints + deepPoints + undatedPoints + volumePoints;
  const score = Math.min(100, Math.round(raw));

  const band: LoadBand =
    score >= 70 ? "overloaded" : score >= 45 ? "heavy" : score >= 20 ? "steady" : "light";

  const label =
    band === "overloaded"
      ? "Piled up"
      : band === "heavy"
        ? "Heavy"
        : band === "steady"
          ? "Steady"
          : "Light";

  const note =
    band === "overloaded"
      ? "This is more than focus can hold. Choose two things and let the rest wait."
      : band === "heavy"
        ? "A lot is competing for attention. One closed loop will lighten it."
        : band === "steady"
          ? "Manageable, with a few open loops. You're in control."
          : "Your mind has room. A good moment to make progress on something meaningful.";

  const drivers: MentalLoadDriver[] = [];
  if (overdue.length) {
    drivers.push({
      key: "overdue",
      label: "Overdue",
      detail: `${overdue.length} task${overdue.length === 1 ? "" : "s"} past their date`,
      points: overduePoints,
    });
  }
  if (pressing.length) {
    drivers.push({
      key: "priority",
      label: "High stakes",
      detail: `${pressing.length} urgent or high priority`,
      points: pressingPoints,
    });
  }
  if (dueToday.length) {
    drivers.push({
      key: "today",
      label: "Due today",
      detail: `${dueToday.length} scheduled for today`,
      points: todayPoints,
    });
  }
  if (deep.length) {
    drivers.push({
      key: "deep",
      label: "Deep work",
      detail: `${deep.length} requiring real focus`,
      points: deepPoints,
    });
  }
  if (undated.length) {
    drivers.push({
      key: "undated",
      label: "Undated",
      detail: `${undated.length} floating with no date`,
      points: undatedPoints,
    });
  }
  if (volumePoints) {
    drivers.push({
      key: "volume",
      label: "Volume",
      detail: `${open.length} open tasks in total`,
      points: volumePoints,
    });
  }

  drivers.sort((a, b) => b.points - a.points);

  return { score, band, label, note, open: open.length, overdue: overdue.length, deep: deep.length, drivers };
}

export interface EnergyMatch {
  task: Task;
  score: number;
  reasons: string[];
}

export function energyMatches(
  tasks: Task[],
  energy: Energy,
  minutesAvailable: number,
  today = new Date(),
): EnergyMatch[] {
  const open = tasks.filter(isOpenTask);

  const matches = open.map((task) => {
    const reasons: string[] = [];
    let score = 0;

    if (task.energy === energy) {
      score += 40;
      reasons.push("Matches your energy");
    } else if (
      (energy === "deep" && task.energy === "light") ||
      (energy === "light" && task.energy === "deep")
    ) {
      score += 4;
    } else {
      score += 12;
    }

    const estimate = task.estimate ?? 0;
    if (estimate > 0 && estimate <= minutesAvailable) {
      score += 20;
      reasons.push(`Fits ${minutesAvailable} min`);
    } else if (estimate > minutesAvailable) {
      score -= 18;
      reasons.push("Longer than your window");
    }

    if (overdueOpen([task], today).length) {
      score += 14;
      reasons.push("Overdue");
    } else if (task.dueDate && dayKey(task.dueDate) === dayKey(today)) {
      score += 7;
      reasons.push("Due today");
    }

    score += priorityWeight(task);
    if (task.priority === "urgent" || task.priority === "high") {
      reasons.push(task.priority === "urgent" ? "Urgent" : "High priority");
    }
    if (task.favorite) score += 3;

    return { task, score, reasons: reasons.slice(0, 2) };
  });

  return matches
    .filter((match) => match.score > 6)
    .sort((a, b) => b.score - a.score || a.task.order - b.task.order);
}

export interface WhatIfPlan {
  pending: Task[];
  deferred: Task[];
  remaining: Task[];
  before: number;
  after: number;
  freed: number;
  capacity: number;
  tomorrowBefore: number;
  tomorrowAfter: number;
  tomorrowOver: boolean;
  status: "empty" | "comfortable" | "tight" | "over";
}

export function whatIf(
  tasks: Task[],
  deferIds: Set<string>,
  capacity: number,
  today = new Date(),
): WhatIfPlan {
  const dueToday = tasksDueOn(tasks, today);
  const overdue = overdueOpen(tasks, today);
  const todayPending = [...dueToday, ...overdue];

  const deferred = todayPending.filter((task) => deferIds.has(task.id));
  const remaining = todayPending.filter((task) => !deferIds.has(task.id));

  const before = estimateMinutes(todayPending);
  const after = estimateMinutes(remaining);
  const freed = before - after;
  const cap = Math.max(1, capacity);

  const tomorrow = startOfDay(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowPending = tasksDueOn(tasks, tomorrow);
  const tomorrowBefore = estimateMinutes(tomorrowPending);
  const tomorrowAfter = tomorrowBefore + estimateMinutes(deferred);
  const tomorrowOver = tomorrowAfter > cap;

  const status: WhatIfPlan["status"] =
    remaining.length === 0
      ? "empty"
      : after > cap
        ? "over"
        : after >= cap * 0.75
          ? "tight"
          : "comfortable";

  return {
    pending: todayPending,
    deferred,
    remaining,
    before,
    after,
    freed,
    capacity: cap,
    tomorrowBefore,
    tomorrowAfter,
    tomorrowOver,
    status,
  };
}

export interface GardenState {
  points: number;
  level: number;
  stage: string;
  progress: number;
  nextAt: number | null;
  completed: number;
  checkins: number;
  focusMinutes: number;
  bestStreak: number;
}

const GARDEN_STAGES = ["Seed", "Sprout", "Seedling", "Budding", "Blooming", "Thriving", "Flourishing"] as const;
const GARDEN_THRESHOLDS = [0, 25, 70, 140, 240, 380, 560] as const;

export function gardenState(
  tasks: Task[],
  habits: Habit[],
  sessions: FocusSession[],
): GardenState {
  const completed = tasks.filter((task) => task.status === "done" && !task.deletedAt).length;
  const checkins = habits.reduce((sum, habit) => sum + habit.checkins.length, 0);
  const bestStreak = habits.reduce((best, habit) => Math.max(best, habitStreak(habit)), 0);
  const focusMinutes = Math.round(
    sessions.filter((session) => session.mode === "focus").reduce((sum, s) => sum + s.minutes, 0),
  );

  const points = Math.round(completed + checkins * 2 + focusMinutes / 10 + bestStreak * 4);

  let level = 0;
  for (let index = 0; index < GARDEN_THRESHOLDS.length; index += 1) {
    if (points >= GARDEN_THRESHOLDS[index]) level = index;
  }

  const currentAt = GARDEN_THRESHOLDS[level];
  const nextAt = level < GARDEN_THRESHOLDS.length - 1 ? GARDEN_THRESHOLDS[level + 1] : null;
  const progress = nextAt
    ? Math.min(100, Math.round(((points - currentAt) / (nextAt - currentAt)) * 100))
    : 100;

  return {
    points,
    level,
    stage: GARDEN_STAGES[level],
    progress,
    nextAt,
    completed,
    checkins,
    focusMinutes,
    bestStreak,
  };
}

export function completedOn(tasks: Task[], date: Date) {
  const key = dayKey(date);
  return tasks.filter(
    (task) =>
      !task.deletedAt && task.completedAt && dayKey(task.completedAt) === key,
  );
}

export function focusMinutesOn(sessions: FocusSession[], date: Date) {
  const key = dayKey(date);
  return Math.round(
    sessions
      .filter((session) => session.mode === "focus" && dayKey(session.endedAt) === key)
      .reduce((sum, session) => sum + session.minutes, 0),
  );
}

export function habitCheckinsOn(habits: Habit[], date: Date) {
  const key = dayKey(date);
  return habits.filter((habit) => habit.checkins.includes(key)).length;
}
