import type { Energy, Priority, TaskStatus, UserSettings } from "./types";

export const APP_NAME = "Dayflow";
export const APP_TAGLINE = "Make momentum visible.";

export const SESSION_COOKIE = "tempo_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
export const RESET_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutes

export const DEFAULT_SETTINGS: UserSettings = {
  theme: "system",
  dailyGoal: 5,
  timezone: "UTC",
  weekStartsOn: 1,
  confetti: true,
  focusMinutes: 25,
  breakMinutes: 5,
  capacityMinutes: 240,
};

export const PRIORITY_META: Record<
  Priority,
  { label: string; dot: string; chip: string; bar: string }
> = {
  low: {
    label: "Low",
    dot: "bg-mint",
    chip: "bg-mint-soft text-mint",
    bar: "bg-mint",
  },
  medium: {
    label: "Medium",
    dot: "bg-info",
    chip: "bg-info-soft text-info",
    bar: "bg-info",
  },
  high: {
    label: "High",
    dot: "bg-warning",
    chip: "bg-warning-soft text-warning",
    bar: "bg-warning",
  },
  urgent: {
    label: "Urgent",
    dot: "bg-danger",
    chip: "bg-danger-soft text-danger",
    bar: "bg-danger",
  },
};

export const PRIORITY_ORDER: Priority[] = ["low", "medium", "high", "urgent"];

export const STATUS_META: Record<TaskStatus, { label: string }> = {
  todo: { label: "To do" },
  in_progress: { label: "In progress" },
  done: { label: "Done" },
};

export const LIST_COLORS = [
  { name: "Violet", hex: "#7c5cff" },
  { name: "Fuchsia", hex: "#ff5cc8" },
  { name: "Tangerine", hex: "#ff8a3d" },
  { name: "Mint", hex: "#0f9d6e" },
  { name: "Sky", hex: "#2f7fe0" },
  { name: "Rose", hex: "#e5484d" },
  { name: "Amber", hex: "#d99a06" },
  { name: "Graphite", hex: "#6b7280" },
];

export const LIST_EMOJIS = ["📥", "🌱", "💼", "🏠", "🛒", "🎯", "📚", "💡", "🏃", "🧘", "🎨", "✈️"];

export const DEFAULT_LISTS = [
  { name: "Personal", color: "#7c5cff", emoji: "🌱", order: 0 },
  { name: "Work", color: "#2f7fe0", emoji: "💼", order: 1 },
  { name: "Errands", color: "#ff8a3d", emoji: "🛒", order: 2 },
];

export const MAX_ATTACHMENTS = 5;
export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
export const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

export const ALLOWED_ATTACHMENT_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/avif",
  "application/pdf",
];

export const ALLOWED_AVATAR_TYPES = ["image/png", "image/jpeg", "image/webp", "image/avif"];

export const TAG_SUGGESTIONS = [
  "deep-work",
  "quick-win",
  "meeting",
  "health",
  "finance",
  "learning",
  "family",
  "creative",
];

export const SORT_OPTIONS = [
  { value: "manual", label: "Manual" },
  { value: "due", label: "Due date" },
  { value: "priority", label: "Priority" },
  { value: "created", label: "Newest" },
  { value: "alpha", label: "A → Z" },
] as const;

export type SortKey = (typeof SORT_OPTIONS)[number]["value"];

export const ENERGY_META: Record<
  Energy,
  { label: string; short: string; description: string; chip: string; bar: string; soft: string }
> = {
  deep: {
    label: "Deep focus",
    short: "Deep",
    description: "Headphones on. Single-threaded thinking.",
    chip: "bg-accent-soft text-accent",
    bar: "bg-accent",
    soft: "var(--accent-soft)",
  },
  light: {
    label: "Light lift",
    short: "Light",
    description: "Admin, errands, quick replies.",
    chip: "bg-info-soft text-info",
    bar: "bg-info",
    soft: "var(--info-soft)",
  },
  social: {
    label: "People",
    short: "Social",
    description: "Calls, meetings, conversations.",
    chip: "bg-pink/12 text-pink",
    bar: "bg-pink",
    soft: "color-mix(in oklab, var(--pink) 14%, transparent)",
  },
  physical: {
    label: "Body",
    short: "Body",
    description: "Movement, chores, making things.",
    chip: "bg-warning-soft text-warning",
    bar: "bg-orange",
    soft: "var(--warning-soft)",
  },
};

export const ENERGY_OPTIONS = (Object.keys(ENERGY_META) as Energy[]).map((value) => ({
  value,
  ...ENERGY_META[value],
}));

export const ESTIMATE_OPTIONS = [10, 15, 20, 30, 45, 60, 90, 120] as const;
export const DEFAULT_ESTIMATE = 30;

export const HABIT_EMOJIS = [
  "🌱", "💧", "🏃", "🧘", "📚", "✍️", "🎸", "🧹", "🌙", "☀️", "🥗", "💪",
];

export const REPLAY_MOODS = [
  { value: "light", emoji: "🌤️", label: "Light" },
  { value: "proud", emoji: "🌟", label: "Proud" },
  { value: "steady", emoji: "🌿", label: "Steady" },
  { value: "scattered", emoji: "🌪️", label: "Scattered" },
  { value: "heavy", emoji: "🪨", label: "Heavy" },
] as const;
