import { MongoClient, type Db, type Collection, type Document } from "mongodb";
import type { Energy, HabitCadence, Priority, TaskStatus, UserSettings } from "./types";
import { APP_NAME, DEFAULT_SETTINGS } from "./constants";

export interface UserDoc extends Document {
  name: string;
  email: string;
  passwordHash: string | null;
  googleId?: string | null;
  emailVerified?: boolean;
  image: string | null;
  imagePublicId: string | null;
  settings: UserSettings;
  resetTokenHash?: string | null;
  resetTokenExpiresAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ListDoc extends Document {
  userId: string;
  name: string;
  color: string;
  emoji: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaskDoc extends Document {
  userId: string;
  listId: string | null;
  title: string;
  notes: string;
  priority: Priority;
  status: TaskStatus;
  dueDate: Date | null;
  completedAt: Date | null;
  estimate: number;
  energy: Energy;
  tags: string[];
  subtasks: { id: string; title: string; done: boolean }[];
  attachments: {
    url: string;
    publicId: string;
    name: string;
    type: string;
    size: number;
    width?: number;
    height?: number;
  }[];
  order: number;
  favorite: boolean;
  archived: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface HabitDoc extends Document {
  userId: string;
  name: string;
  emoji: string;
  color: string;
  cadence: HabitCadence;
  targetPerWeek: number;
  checkins: string[];
  order: number;
  archived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface FocusSessionDoc extends Document {
  userId: string;
  taskId: string | null;
  label: string;
  minutes: number;
  mode: "focus" | "break";
  startedAt: Date;
  endedAt: Date;
  createdAt: Date;
}

export interface ReplayDoc extends Document {
  userId: string;
  date: string;
  reflection: string;
  mood: string | null;
  createdAt: Date;
  updatedAt: Date;
}

type GlobalMongo = typeof globalThis & {
  _tempoMongoClient?: MongoClient;
  _tempoMongoPromise?: Promise<MongoClient>;
  _tempoIndexesPromise?: Promise<void>;
};

const globalForMongo = globalThis as GlobalMongo;

function getUri() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI is missing. Add your MongoDB Atlas connection string to .env.local.",
    );
  }
  return uri;
}

export async function getMongoClient(): Promise<MongoClient> {
  if (globalForMongo._tempoMongoClient) return globalForMongo._tempoMongoClient;

  if (!globalForMongo._tempoMongoPromise) {
    const client = new MongoClient(getUri(), {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10_000,
      appName: `${APP_NAME} Web`,
    });
    globalForMongo._tempoMongoPromise = client.connect().then((connected) => {
      globalForMongo._tempoMongoClient = connected;
      return connected;
    });
  }

  return globalForMongo._tempoMongoPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getMongoClient();
  return client.db(process.env.MONGODB_DB || "tempo");
}

export interface Collections {
  users: Collection<UserDoc>;
  lists: Collection<ListDoc>;
  tasks: Collection<TaskDoc>;
  habits: Collection<HabitDoc>;
  focusSessions: Collection<FocusSessionDoc>;
  replays: Collection<ReplayDoc>;
}

export async function getCollections(): Promise<Collections> {
  const db = await getDb();
  const collections: Collections = {
    users: db.collection<UserDoc>("users"),
    lists: db.collection<ListDoc>("lists"),
    tasks: db.collection<TaskDoc>("tasks"),
    habits: db.collection<HabitDoc>("habits"),
    focusSessions: db.collection<FocusSessionDoc>("focusSessions"),
    replays: db.collection<ReplayDoc>("replays"),
  };

  if (!globalForMongo._tempoIndexesPromise) {
    globalForMongo._tempoIndexesPromise = (async () => {
      await Promise.all([
        collections.users.createIndex({ email: 1 }, { unique: true }),
        collections.users.createIndex(
          { googleId: 1 },
          { unique: true, partialFilterExpression: { googleId: { $type: "string" } } },
        ),
        collections.tasks.createIndex({ userId: 1, deletedAt: 1, completedAt: 1 }),
        collections.tasks.createIndex({ userId: 1, listId: 1, order: 1 }),
        collections.tasks.createIndex({ userId: 1, updatedAt: -1 }),
        collections.lists.createIndex({ userId: 1, order: 1 }),
        collections.habits.createIndex({ userId: 1, order: 1 }),
        collections.focusSessions.createIndex({ userId: 1, endedAt: -1 }),
        collections.replays.createIndex({ userId: 1, date: 1 }, { unique: true }),
      ]);
    })().catch((error) => {
      globalForMongo._tempoIndexesPromise = undefined;
      console.error("[tempo] Failed to create indexes:", error);
    });
  }

  return collections;
}

export { DEFAULT_SETTINGS };
