import { ObjectId, type AnyBulkWriteOperation } from "mongodb";
import { getCollections, type TaskDoc } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import { reorderSchema } from "@/lib/validators";
import { fail, ok, readJson, firstIssue, serverError } from "@/lib/api";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);

  const body = await readJson(request);
  const parsed = reorderSchema.safeParse(body);
  if (!parsed.success) return fail(firstIssue(parsed.error), 422);

  const now = new Date();
  const operations: AnyBulkWriteOperation<TaskDoc>[] = [];

  for (const item of parsed.data.items) {
    if (!ObjectId.isValid(item.id)) continue;
    const set: Record<string, unknown> = { order: item.order, updatedAt: now };
    if (item.listId !== undefined) set.listId = item.listId;
    operations.push({
      updateOne: {
        filter: { _id: new ObjectId(item.id), userId: user.id },
        update: { $set: set },
      },
    });
  }

  if (!operations.length) return ok({ ok: true, count: 0 });

  try {
    const { tasks } = await getCollections();
    const result = await tasks.bulkWrite(operations, { ordered: false });
    return ok({ ok: true, count: result.modifiedCount });
  } catch (error) {
    return serverError(error, "tasks:reorder");
  }
}
