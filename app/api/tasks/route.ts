import { ObjectId, type WithId } from "mongodb";
import { getCollections } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import { taskCreateSchema } from "@/lib/validators";
import { fail, ok, readJson, fieldErrors, firstIssue, serverError } from "@/lib/api";
import { toTask } from "@/lib/mappers";
import type { TaskDoc } from "@/lib/mongodb";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);

  try {
    const { tasks } = await getCollections();
    const docs = await tasks
      .find({ userId: user.id })
      .sort({ order: 1, createdAt: -1 })
      .limit(3000)
      .toArray();

    return ok({ tasks: docs.map(toTask) });
  } catch (error) {
    return serverError(error, "tasks:list");
  }
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);

  const body = await readJson(request);
  const parsed = taskCreateSchema.safeParse(body);
  if (!parsed.success) {
    return fail(firstIssue(parsed.error), 422, fieldErrors(parsed.error));
  }

  const input = parsed.data;

  try {
    const { tasks, lists } = await getCollections();

    const listId: string | null = input.listId ?? null;
    if (listId) {
      if (!ObjectId.isValid(listId)) return fail("That list no longer exists.", 422, { listId: "Choose a different list." });
      const list = await lists.findOne({ _id: new ObjectId(listId), userId: user.id });
      if (!list) return fail("That list no longer exists.", 422, { listId: "Choose a different list." });
    }

    const last = await tasks.find({ userId: user.id }).sort({ order: -1 }).limit(1).next();
    const now = new Date();
    const _id = new ObjectId();

    const doc: WithId<TaskDoc> = {
      _id,
      userId: user.id,
      listId,
      title: input.title,
      notes: input.notes ?? "",
      priority: input.priority ?? "medium",
      status: input.status ?? "todo",
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
      completedAt: input.status === "done" ? now : null,
      estimate: input.estimate ?? 30,
      energy: input.energy ?? "light",
      tags: Array.from(new Set((input.tags ?? []).map((tag) => tag.toLowerCase()))),
      subtasks: input.subtasks ?? [],
      attachments: [],
      order: (last?.order ?? -1024) + 1024,
      favorite: input.favorite ?? false,
      archived: false,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    };

    await tasks.insertOne(doc);
    return ok({ task: toTask(doc) }, 201);
  } catch (error) {
    return serverError(error, "tasks:create");
  }
}
