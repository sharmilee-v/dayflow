import { MongoClient, ObjectId } from "mongodb";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";

try {
  process.loadEnvFile(".env.local");
} catch {
  // .env.local is optional for scripts; fall back to the shell environment.
}

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "tempo";

if (!uri) {
  console.error("MONGODB_URI is missing. Add it to .env.local first.");
  process.exit(1);
}

const DEMO_EMAIL = "demo@dayflow.app";
const DEMO_PASSWORD = "demo1234";

const now = new Date();
const at = (dayOffset, hour = 17, minute = 0) => {
  const date = new Date(now);
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, minute, 0, 0);
  return date;
};

const keyOf = (date) => {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

/** Build a believable check-in history, skipping weekends and a few misses. */
function buildCheckins({ cadence, days, missEvery, missOffset = 0 }) {
  const list = [];
  for (let index = 0; index < days; index += 1) {
    const date = at(-index, 8);
    if (cadence === "weekdays") {
      const weekday = date.getDay();
      if (weekday === 0 || weekday === 6) continue;
    }
    if (missEvery && (index + missOffset) % missEvery === 0) continue;
    list.push(keyOf(date));
  }
  return [...new Set(list)].sort();
}

function sub(taskId, title, done = false) {
  return { id: `${taskId}-${crypto.randomBytes(3).toString("hex")}`, title, done };
}

const client = new MongoClient(uri);

async function main() {
  await client.connect();
  const db = client.db(dbName);

  const users = db.collection("users");
  const lists = db.collection("lists");
  const tasks = db.collection("tasks");
  const habits = db.collection("habits");
  const focusSessions = db.collection("focusSessions");
  const replays = db.collection("replays");

  const existing = await users.findOne({ email: DEMO_EMAIL });
  if (existing) {
    const uid = existing._id.toHexString();
    await tasks.deleteMany({ userId: uid });
    await lists.deleteMany({ userId: uid });
    await habits.deleteMany({ userId: uid });
    await focusSessions.deleteMany({ userId: uid });
    await replays.deleteMany({ userId: uid });
    await users.deleteOne({ _id: existing._id });
    console.log("Removed previous demo account and its data.");
  }

  const userId = new ObjectId();
  const uid = userId.toHexString();
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  await users.insertOne({
    _id: userId,
    name: "Demo User",
    email: DEMO_EMAIL,
    passwordHash,
    image: null,
    imagePublicId: null,
    settings: {
      theme: "system",
      dailyGoal: 5,
      timezone: "Asia/Kolkata",
      weekStartsOn: 1,
      confetti: true,
      focusMinutes: 25,
      breakMinutes: 5,
      capacityMinutes: 240,
    },
    createdAt: now,
    updatedAt: now,
  });

  const listDocs = [
    { _id: new ObjectId(), userId: uid, name: "Personal", color: "#7c5cff", emoji: "🌱", order: 0 },
    { _id: new ObjectId(), userId: uid, name: "Work", color: "#2f7fe0", emoji: "💼", order: 1 },
    { _id: new ObjectId(), userId: uid, name: "Errands", color: "#ff8a3d", emoji: "🛒", order: 2 },
  ].map((list) => ({ ...list, createdAt: now, updatedAt: now }));

  await lists.insertMany(listDocs);

  const [personal, work, errands] = listDocs.map((list) => list._id.toHexString());

  const seed = [
    // Today
    {
      listId: personal,
      title: "Morning routine — stretch + journal",
      priority: "medium",
      dueDate: at(0, 8),
      status: "done",
      completedAt: at(0, 8, 25),
      tags: ["health"],
      subtasks: [sub("t1", "10 min stretch"), sub("t1", "Write three lines", true)],
      favorite: true,
      notes: "Keep it small. Momentum beats intensity.",
    },
    {
      listId: work,
      title: "Finalize Q3 roadmap deck",
      priority: "urgent",
      dueDate: at(0, 15),
      tags: ["deep-work", "meeting"],
      notes: "Slide 6 needs the new pricing tiers. Ping Maya for the retention numbers.",
      subtasks: [
        sub("t2", "Pull retention chart", true),
        sub("t2", "Update pricing slide"),
        sub("t2", "Send for review"),
      ],
      favorite: true,
    },
    {
      listId: work,
      title: "Review pull requests",
      priority: "high",
      dueDate: at(0, 18),
      tags: ["deep-work"],
    },
    {
      listId: personal,
      title: "Book dentist appointment",
      priority: "low",
      dueDate: at(0, 19),
      tags: ["health"],
    },
    {
      listId: errands,
      title: "Pick up groceries",
      priority: "medium",
      dueDate: at(0, 20),
      tags: ["quick-win"],
      notes: "Oat milk, spinach, coffee beans, lemons.",
      status: "in_progress",
    },

    // Tomorrow / upcoming
    {
      listId: work,
      title: "1:1 with Priya",
      priority: "medium",
      dueDate: at(1, 10),
      tags: ["meeting"],
      subtasks: [sub("t6", "Collect feedback notes"), sub("t6", "Prepare growth questions")],
    },
    {
      listId: personal,
      title: "Plan weekend hiking trip",
      priority: "low",
      dueDate: at(1, 20),
      tags: ["family", "health"],
    },
    {
      listId: work,
      title: "Ship onboarding email sequence",
      priority: "high",
      dueDate: at(2, 12),
      tags: ["deep-work", "creative"],
    },
    {
      listId: errands,
      title: "Renew car insurance",
      priority: "urgent",
      dueDate: at(2, 17),
      tags: ["finance"],
      notes: "Compare two quotes before renewing.",
    },
    {
      listId: personal,
      title: "Call mom",
      priority: "medium",
      dueDate: at(3, 19),
      tags: ["family"],
      favorite: true,
    },
    {
      listId: work,
      title: "Draft design system audit",
      priority: "medium",
      dueDate: at(4, 14),
      tags: ["creative"],
      notes: "Inventory buttons, inputs, and empty states.",
    },
    {
      listId: personal,
      title: "Read 30 pages",
      priority: "low",
      dueDate: at(5, 21),
      tags: ["learning"],
    },
    {
      listId: work,
      title: "Quarterly budget review",
      priority: "high",
      dueDate: at(6, 11),
      tags: ["finance", "meeting"],
    },

    // Overdue
    {
      listId: work,
      title: "Send invoice to Northwind",
      priority: "urgent",
      dueDate: at(-1, 16),
      tags: ["finance"],
    },
    {
      listId: personal,
      title: "Water the plants",
      priority: "low",
      dueDate: at(-1, 9),
      tags: ["quick-win"],
    },
    {
      listId: errands,
      title: "Return the parcel",
      priority: "medium",
      dueDate: at(-3, 15),
      tags: ["quick-win"],
    },
    {
      listId: work,
      title: "Update portfolio case study",
      priority: "medium",
      dueDate: at(-4, 18),
      tags: ["creative", "deep-work"],
      notes: "Add the Dayflow redesign section.",
    },

    // Completed this week (for the charts + streak)
    {
      listId: work,
      title: "Kickoff call with design team",
      priority: "medium",
      dueDate: at(-1, 10),
      status: "done",
      completedAt: at(-1, 10, 40),
      tags: ["meeting"],
    },
    {
      listId: personal,
      title: "Evening run — 5k",
      priority: "medium",
      dueDate: at(-1, 19),
      status: "done",
      completedAt: at(-1, 19, 30),
      tags: ["health"],
    },
    {
      listId: work,
      title: "Fix checkout alignment bug",
      priority: "high",
      dueDate: at(-2, 13),
      status: "done",
      completedAt: at(-2, 13, 15),
      tags: ["deep-work"],
    },
    {
      listId: personal,
      title: "Meal prep for the week",
      priority: "low",
      dueDate: at(-2, 18),
      status: "done",
      completedAt: at(-2, 18, 50),
      tags: ["health", "family"],
    },
    {
      listId: errands,
      title: "Pay electricity bill",
      priority: "high",
      dueDate: at(-3, 12),
      status: "done",
      completedAt: at(-3, 12, 5),
      tags: ["finance"],
    },
    {
      listId: work,
      title: "Write release notes",
      priority: "medium",
      dueDate: at(-3, 17),
      status: "done",
      completedAt: at(-3, 16, 45),
      tags: ["creative"],
    },
    {
      listId: personal,
      title: "Meditate 10 minutes",
      priority: "low",
      dueDate: at(0, 7),
      status: "done",
      completedAt: at(0, 7, 20),
      tags: ["health"],
    },
    {
      listId: personal,
      title: "Tidy the desk",
      priority: "low",
      dueDate: at(-4, 20),
      status: "done",
      completedAt: at(-4, 20, 10),
      tags: ["quick-win"],
    },

    // Backlog / no due date
    {
      listId: personal,
      title: "Learn watercolor basics",
      priority: "low",
      tags: ["creative", "learning"],
      notes: "Three starter tutorials saved on YouTube.",
    },
    {
      listId: work,
      title: "Explore analytics alternatives",
      priority: "low",
      tags: ["learning"],
    },
    {
      listId: personal,
      title: "Plan birthday dinner",
      priority: "medium",
      dueDate: at(9, 19),
      tags: ["family"],
    },
    {
      listId: work,
      title: "Refresh brand guidelines",
      priority: "medium",
      tags: ["creative"],
    },
    {
      listId: errands,
      title: "Donate old clothes",
      priority: "low",
      tags: ["quick-win"],
    },
    {
      listId: personal,
      title: "Back up laptop",
      priority: "high",
      dueDate: at(8, 21),
      tags: ["quick-win"],
    },
  ];

  const taskDocs = seed.map((item, index) => ({
    _id: new ObjectId(),
    userId: uid,
    listId: item.listId ?? null,
    title: item.title,
    notes: item.notes ?? "",
    priority: item.priority ?? "medium",
    status: item.status ?? "todo",
    dueDate: item.dueDate ?? null,
    completedAt: item.completedAt ?? null,
    estimate:
      item.estimate ??
      (item.priority === "urgent"
        ? 60
        : item.priority === "high"
          ? 45
          : item.priority === "low"
            ? 20
            : 30),
    energy:
      item.energy ??
      (item.tags?.includes("deep-work")
        ? "deep"
        : item.tags?.includes("meeting")
          ? "social"
          : item.tags?.includes("health")
            ? "physical"
            : "light"),
    tags: item.tags ?? [],
    subtasks: item.subtasks ?? [],
    attachments: [],
    order: (index + 1) * 1024,
    favorite: item.favorite ?? false,
    archived: false,
    deletedAt: null,
    createdAt: at(-10 + (index % 6), 9, index % 60),
    updatedAt: now,
  }));

  // A couple of tasks already in the trash, so the Trash view isn't empty.
  taskDocs.push(
    {
      _id: new ObjectId(),
      userId: uid,
      listId: personal,
      title: "Cancel unused subscription",
      notes: "",
      priority: "low",
      status: "todo",
      dueDate: at(-6, 12),
      completedAt: null,
      tags: ["finance"],
      subtasks: [],
      attachments: [],
      order: 50000,
      favorite: false,
      archived: false,
      deletedAt: at(-2, 11),
      createdAt: at(-12, 9),
      updatedAt: at(-2, 11),
    },
    {
      _id: new ObjectId(),
      userId: uid,
      listId: work,
      title: "Old sprint retro notes",
      notes: "",
      priority: "low",
      status: "todo",
      dueDate: null,
      completedAt: null,
      tags: [],
      subtasks: [],
      attachments: [],
      order: 51000,
      favorite: false,
      archived: false,
      deletedAt: at(-1, 15),
      createdAt: at(-9, 9),
      updatedAt: at(-1, 15),
    },
  );

  await tasks.insertMany(taskDocs);

  const habitSeeds = [
    { name: "Morning stretch", emoji: "🧘", color: "#7c5cff", cadence: "daily", targetPerWeek: 7, days: 21, missEvery: 5, missOffset: 2 },
    { name: "Read 20 pages", emoji: "📚", color: "#2f7fe0", cadence: "daily", targetPerWeek: 7, days: 21, missEvery: 4, missOffset: 1 },
    { name: "Drink 2L water", emoji: "💧", color: "#0f9d6e", cadence: "daily", targetPerWeek: 7, days: 12, missEvery: 3, missOffset: 2 },
    { name: "Deep work block", emoji: "💻", color: "#ff8a3d", cadence: "weekdays", targetPerWeek: 5, days: 16, missEvery: 6, missOffset: 3 },
  ];

  const habitDocs = habitSeeds.map((habit, index) => ({
    userId: uid,
    name: habit.name,
    emoji: habit.emoji,
    color: habit.color,
    cadence: habit.cadence,
    targetPerWeek: habit.targetPerWeek,
    checkins: buildCheckins(habit),
    order: (index + 1) * 1024,
    archived: false,
    createdAt: at(-30, 8),
    updatedAt: now,
  }));

  await habits.insertMany(habitDocs);

  const taskByTitle = new Map(taskDocs.map((doc) => [doc.title, doc._id.toHexString()]));

  const focusSeeds = [
    { title: "Finalize Q3 roadmap deck", offset: 0, hour: 9, minutes: 50 },
    { title: "Review pull requests", offset: 0, hour: 11, minutes: 25 },
    { title: null, offset: 0, hour: 11, minutes: 5, mode: "break" },
    { title: "Draft design system audit", offset: -1, hour: 10, minutes: 45 },
    { title: "Ship onboarding email sequence", offset: -1, hour: 15, minutes: 30 },
    { title: null, offset: -1, hour: 15, minutes: 10, mode: "break" },
    { title: "Fix checkout alignment bug", offset: -2, hour: 9, minutes: 50 },
    { title: "Write release notes", offset: -2, hour: 14, minutes: 25 },
    { title: "Quarterly budget review", offset: -3, hour: 11, minutes: 60 },
    { title: "Plan weekend hiking trip", offset: -4, hour: 16, minutes: 20 },
    { title: null, offset: -4, hour: 16, minutes: 5, mode: "break" },
    { title: "Draft design system audit", offset: -5, hour: 10, minutes: 40 },
    { title: "Kickoff call with design team", offset: -6, hour: 9, minutes: 30 },
  ];

  const focusDocs = focusSeeds.map((session) => {
    const endedAt = at(session.offset, session.hour, 55);
    const startedAt = new Date(endedAt.getTime() - session.minutes * 60_000);
    return {
      userId: uid,
      taskId: session.title ? taskByTitle.get(session.title) ?? null : null,
      label: session.title ?? "Break",
      minutes: session.minutes,
      mode: session.mode ?? "focus",
      startedAt,
      endedAt,
      createdAt: endedAt,
    };
  });

  await focusSessions.insertMany(focusDocs);

  const replaySeeds = [
    {
      offset: -1,
      mood: "steady",
      reflection:
        "Moved the roadmap forward without forcing it. The afternoon wobbled, but I closed the three things that actually mattered.",
    },
    {
      offset: -2,
      mood: "proud",
      reflection:
        "Shipped the checkout fix and finally stopped rereading the same email. Progress feels quieter than I expected.",
    },
    {
      offset: -4,
      mood: "scattered",
      reflection:
        "Too many tabs open, literally and mentally. Tomorrow gets one priority before anything else.",
    },
    {
      offset: -6,
      mood: "light",
      reflection:
        "A slow start, a long walk, and one small task done. Not every day needs to be a chapter.",
    },
  ];

  const replayDocs = replaySeeds.map((replay) => {
    const date = at(replay.offset, 21);
    return {
      userId: uid,
      date: keyOf(date),
      reflection: replay.reflection,
      mood: replay.mood,
      createdAt: date,
      updatedAt: date,
    };
  });

  await replays.insertMany(replayDocs);

  await tasks.createIndex({ userId: 1, deletedAt: 1, completedAt: 1 });
  await tasks.createIndex({ userId: 1, listId: 1, order: 1 });
  await tasks.createIndex({ userId: 1, updatedAt: -1 });
  await users.createIndex({ email: 1 }, { unique: true });
  await lists.createIndex({ userId: 1, order: 1 });
  await habits.createIndex({ userId: 1, order: 1 });
  await focusSessions.createIndex({ userId: 1, endedAt: -1 });
  await replays.createIndex({ userId: 1, date: 1 }, { unique: true });

  console.log("");
  console.log("  Dayflow demo data seeded ✨");
  console.log(`  Email:    ${DEMO_EMAIL}`);
  console.log(`  Password: ${DEMO_PASSWORD}`);
  console.log(
    `  Database: ${dbName} (${taskDocs.length} tasks, ${listDocs.length} lists, ${habitDocs.length} habits, ${focusDocs.length} focus sessions, ${replayDocs.length} replays)`,
  );
  console.log("");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await client.close();
  });
