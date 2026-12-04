import { ObjectId } from "mongodb";
import { getCollections } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import { bulkSchema } from "@/lib/validators";
import { fail, ok, readJson, fieldErrors, firstIssue, serverError } from "@/lib/api";
import { destroyAsset } from "@/lib/cloudinary";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);

  const body = await readJson(request);
  const parsed = bulkSchema.safeParse(body);
  if (!parsed.success) {
    return fail(firstIssue(parsed.error), 422, fieldErrors(parsed.error));
  }

  const { action, ids, listId, priority } = parsed.data;
  const objectIds = ids.filter((id) => ObjectId.isValid(id)).map((id) => new ObjectId(id));
  if (!objectIds.length) return fail("No valid tasks were selected.", 422);

  const filter = { _id: { $in: objectIds }, userId: user.id };
  const now = new Date();

  try {
    const { tasks, lists } = await getCollections();

    if (action === "complete" || action === "uncomplete") {
      const done = action === "complete";
      const result = await tasks.updateMany(filter, {
        $set: {
          status: done ? "done" : "todo",
          completedAt: done ? now : null,
          updatedAt: now,
        },
      });
      return ok({ ok: true, count: result.modifiedCount });
    }

    if (action === "delete") {
      const result = await tasks.updateMany(filter, {
        $set: { deletedAt: now, updatedAt: now },
      });
      return ok({ ok: true, count: result.modifiedCount });
    }

    if (action === "restore") {
      const result = await tasks.updateMany(filter, {
        $set: { deletedAt: null, updatedAt: now },
      });
      return ok({ ok: true, count: result.modifiedCount });
    }

    if (action === "purge") {
      const docs = await tasks.find(filter).toArray();
      const result = await tasks.deleteMany(filter);
      await Promise.allSettled(
        docs.flatMap((doc) => (doc.attachments ?? []).map((a) => destroyAsset(a.publicId))),
      );
      return ok({ ok: true, count: result.deletedCount });
    }

    if (action === "move") {
      const target = listId ?? null;
      if (target) {
        if (!ObjectId.isValid(target)) return fail("Pick a valid list.", 422);
        const list = await lists.findOne({ _id: new ObjectId(target), userId: user.id });
        if (!list) return fail("Pick a valid list.", 422);
      }
      const result = await tasks.updateMany(filter, {
        $set: { listId: target, updatedAt: now },
      });
      return ok({ ok: true, count: result.modifiedCount });
    }

    if (action === "priority") {
      if (!priority) return fail("Pick a priority.", 422);
      const result = await tasks.updateMany(filter, {
        $set: { priority, updatedAt: now },
      });
      return ok({ ok: true, count: result.modifiedCount });
    }

    return fail("Unsupported action.", 422);
  } catch (error) {
    return serverError(error, "tasks:bulk");
  }
}
