import type { WithId } from "mongodb";
import type { FocusSessionDoc, HabitDoc, ListDoc, ReplayDoc, TaskDoc, UserDoc } from "./mongodb";
import type { DayReplay, FocusSession, Habit, SessionUser, Task, TaskList } from "./types";
import { DEFAULT_ESTIMATE, DEFAULT_SETTINGS } from "./constants";

export function toTask(doc: WithId<TaskDoc>): Task {
  return {
    id: doc._id.toHexString(),
    listId: doc.listId ?? null,
    title: doc.title,
    notes: doc.notes ?? "",
    priority: doc.priority ?? "medium",
    status: doc.status ?? "todo",
    dueDate: doc.dueDate ? doc.dueDate.toISOString() : null,
    completedAt: doc.completedAt ? doc.completedAt.toISOString() : null,
    estimate: typeof doc.estimate === "number" ? doc.estimate : DEFAULT_ESTIMATE,
    energy: doc.energy ?? "light",
    tags: Array.isArray(doc.tags) ? doc.tags : [],
    subtasks: Array.isArray(doc.subtasks) ? doc.subtasks : [],
    attachments: Array.isArray(doc.attachments) ? doc.attachments : [],
    order: typeof doc.order === "number" ? doc.order : 0,
    favorite: Boolean(doc.favorite),
    archived: Boolean(doc.archived),
    deletedAt: doc.deletedAt ? doc.deletedAt.toISOString() : null,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export function toList(doc: WithId<ListDoc>): TaskList {
  return {
    id: doc._id.toHexString(),
    name: doc.name,
    color: doc.color,
    emoji: doc.emoji,
    order: doc.order ?? 0,
    createdAt: doc.createdAt.toISOString(),
  };
}

export function toSessionUser(doc: WithId<UserDoc>): SessionUser {
  return {
    id: doc._id.toHexString(),
    name: doc.name,
    email: doc.email,
    image: doc.image ?? null,
    imagePublicId: doc.imagePublicId ?? null,
    settings: { ...DEFAULT_SETTINGS, ...(doc.settings ?? {}) },
    createdAt: doc.createdAt.toISOString(),
  };
}

export function toHabit(doc: WithId<HabitDoc>): Habit {
  return {
    id: doc._id.toHexString(),
    name: doc.name,
    emoji: doc.emoji ?? "🌱",
    color: doc.color ?? "#7c5cff",
    cadence: doc.cadence ?? "daily",
    targetPerWeek: doc.targetPerWeek ?? 7,
    checkins: Array.isArray(doc.checkins) ? doc.checkins : [],
    order: doc.order ?? 0,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export function toFocusSession(doc: WithId<FocusSessionDoc>): FocusSession {
  return {
    id: doc._id.toHexString(),
    taskId: doc.taskId ?? null,
    label: doc.label ?? "Focus session",
    minutes: doc.minutes,
    mode: doc.mode ?? "focus",
    startedAt: doc.startedAt.toISOString(),
    endedAt: doc.endedAt.toISOString(),
  };
}

export function toReplay(doc: WithId<ReplayDoc>): DayReplay {
  return {
    id: doc._id.toHexString(),
    date: doc.date,
    reflection: doc.reflection ?? "",
    mood: doc.mood ?? null,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}
