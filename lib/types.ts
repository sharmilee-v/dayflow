export type Priority = "low" | "medium" | "high" | "urgent";
export type TaskStatus = "todo" | "in_progress" | "done";
export type Theme = "light" | "dark" | "system";
export type Energy = "deep" | "light" | "social" | "physical";
export type HabitCadence = "daily" | "weekdays";

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Attachment {
  url: string;
  publicId: string;
  name: string;
  type: string;
  size: number;
  width?: number;
  height?: number;
}

export interface Task {
  id: string;
  listId: string | null;
  title: string;
  notes: string;
  priority: Priority;
  status: TaskStatus;
  dueDate: string | null;
  completedAt: string | null;
  estimate: number;
  energy: Energy;
  tags: string[];
  subtasks: Subtask[];
  attachments: Attachment[];
  order: number;
  favorite: boolean;
  archived: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskList {
  id: string;
  name: string;
  color: string;
  emoji: string;
  order: number;
  createdAt: string;
}

export interface UserSettings {
  theme: Theme;
  dailyGoal: number;
  timezone: string;
  weekStartsOn: 0 | 1;
  confetti: boolean;
  focusMinutes: number;
  breakMinutes: number;
  capacityMinutes: number;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  imagePublicId: string | null;
  settings: UserSettings;
  createdAt: string;
}

export interface TaskInput {
  title: string;
  listId?: string | null;
  notes?: string;
  priority?: Priority;
  status?: TaskStatus;
  dueDate?: string | null;
  estimate?: number;
  energy?: Energy;
  tags?: string[];
  subtasks?: Subtask[];
  favorite?: boolean;
}

export type TaskPatch = Partial<
  Pick<
    Task,
    | "title"
    | "listId"
    | "notes"
    | "priority"
    | "status"
    | "dueDate"
    | "estimate"
    | "energy"
    | "tags"
    | "subtasks"
    | "attachments"
    | "favorite"
    | "archived"
    | "order"
  >
> & { completedAt?: string | null };

export type ViewKey =
  | "today"
  | "upcoming"
  | "all"
  | "completed"
  | "trash"
  | "favorites"
  | `list:${string}`;

export interface Habit {
  id: string;
  name: string;
  emoji: string;
  color: string;
  cadence: HabitCadence;
  targetPerWeek: number;
  checkins: string[];
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface HabitInput {
  name: string;
  emoji?: string;
  color?: string;
  cadence?: HabitCadence;
  targetPerWeek?: number;
}

export interface FocusSession {
  id: string;
  taskId: string | null;
  label: string;
  minutes: number;
  mode: "focus" | "break";
  startedAt: string;
  endedAt: string;
}

export interface DayReplay {
  id: string;
  date: string;
  reflection: string;
  mood: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApiError {
  error: string;
  fields?: Record<string, string>;
}
