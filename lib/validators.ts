import { z } from "zod";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Enter your email address")
  .max(200, "That email is too long")
  .regex(EMAIL_RE, "Enter a valid email address");

const isoDate = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), "Enter a valid date");

const priority = z.enum(["low", "medium", "high", "urgent"]);
const status = z.enum(["todo", "in_progress", "done"]);
const energy = z.enum(["deep", "light", "social", "physical"]);

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Tell us your name (2+ characters)").max(60, "Keep it under 60 characters"),
  email: emailField,
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .max(72, "Keep it under 72 characters"),
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Enter your password").max(72),
});

export const subtaskSchema = z.object({
  id: z.string().min(1).max(64),
  title: z.string().trim().min(1, "Subtask title is required").max(200),
  done: z.boolean(),
});

export const attachmentSchema = z.object({
  url: z.string().min(4),
  publicId: z.string().min(1),
  name: z.string().max(200),
  type: z.string().max(120),
  size: z.number().nonnegative(),
  width: z.number().optional(),
  height: z.number().optional(),
});

export const taskCreateSchema = z.object({
  title: z.string().trim().min(1, "Give your task a title").max(240, "Keep it under 240 characters"),
  listId: z.string().nullable().optional(),
  notes: z.string().max(20_000, "Notes are too long").optional(),
  priority: priority.optional(),
  status: status.optional(),
  dueDate: isoDate.nullable().optional(),
  estimate: z.number().int().min(5, "At least 5 minutes").max(1440, "Keep it under a day").optional(),
  energy: energy.optional(),
  tags: z.array(z.string().trim().min(1).max(30)).max(12, "Up to 12 tags").optional(),
  subtasks: z.array(subtaskSchema).max(50, "Up to 50 subtasks").optional(),
  favorite: z.boolean().optional(),
});

export const taskUpdateSchema = taskCreateSchema.partial().extend({
  attachments: z.array(attachmentSchema).max(5).optional(),
  order: z.number().optional(),
  archived: z.boolean().optional(),
  completedAt: isoDate.nullable().optional(),
});

export const listCreateSchema = z.object({
  name: z.string().trim().min(1, "Name your list").max(40, "Keep it under 40 characters"),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Pick a color"),
  emoji: z.string().trim().min(1, "Pick an emoji").max(8),
});

export const listUpdateSchema = listCreateSchema.partial().extend({
  order: z.number().optional(),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "At least 2 characters").max(60).optional(),
  image: z.string().nullable().optional(),
  imagePublicId: z.string().nullable().optional(),
  settings: z
    .object({
      theme: z.enum(["light", "dark", "system"]).optional(),
      dailyGoal: z.number().int().min(1).max(50).optional(),
      timezone: z.string().min(1).max(64).optional(),
      weekStartsOn: z.union([z.literal(0), z.literal(1)]).optional(),
      confetti: z.boolean().optional(),
      focusMinutes: z.number().int().min(5).max(120).optional(),
      breakMinutes: z.number().int().min(1).max(60).optional(),
      capacityMinutes: z.number().int().min(30).max(960).optional(),
    })
    .partial()
    .optional(),
});

export const forgotPasswordSchema = z.object({
  email: emailField,
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(20, "That reset link looks incomplete").max(200),
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .max(72, "Keep it under 72 characters"),
});

export const habitCreateSchema = z.object({
  name: z.string().trim().min(1, "Name your habit").max(60, "Keep it under 60 characters"),
  emoji: z.string().trim().min(1).max(8).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Pick a color").optional(),
  cadence: z.enum(["daily", "weekdays"]).optional(),
  targetPerWeek: z.number().int().min(1).max(7).optional(),
});

export const habitUpdateSchema = habitCreateSchema.partial().extend({
  order: z.number().optional(),
  checkins: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).max(4000).optional(),
});

export const habitCheckSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date like 2026-01-31"),
  done: z.boolean().optional(),
});

export const focusSessionSchema = z.object({
  taskId: z.string().nullable().optional(),
  label: z.string().trim().max(200).optional(),
  minutes: z.number().min(1).max(600),
  mode: z.enum(["focus", "break"]).optional(),
  startedAt: isoDate.optional(),
  endedAt: isoDate.optional(),
});

export const replaySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date like 2026-01-31"),
  reflection: z.string().max(5000, "Keep it under 5,000 characters").optional(),
  mood: z.string().max(32).nullable().optional(),
});

export const bulkSchema = z.object({
  action: z.enum(["complete", "uncomplete", "delete", "restore", "purge", "move", "priority"]),
  ids: z.array(z.string().min(1)).min(1, "Select at least one task").max(500),
  listId: z.string().nullable().optional(),
  priority: priority.optional(),
});

export const reorderSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        order: z.number(),
        listId: z.string().nullable().optional(),
      }),
    )
    .max(2000),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password"),
  newPassword: z
    .string()
    .min(8, "Use at least 8 characters")
    .max(72, "Keep it under 72 characters"),
});
