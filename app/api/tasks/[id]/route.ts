import { ObjectId } from "mongodb";
import { getCollections } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import { taskUpdateSchema } from "@/lib/validators";
import { fail, ok, readJson, fieldErrors, firstIssue, serverError } from "@/lib/api";
import { toTask } from "@/lib/mappers";
import { destroyAsset } from "@/lib/cloudinary";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Ctx) {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);

  const { id } = await context.params;
  if (!ObjectId.isValid(id)) return fail("Task not found.", 404);

  const body = await readJson(request);
  const parsed = taskUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return fail(firstIssue(parsed.error), 422, fieldErrors(parsed.error));
  }

  const input = parsed.data;
  const set: Record<string, unknown> = { updatedAt: new Date() };

  if (input.title !== undefined) set.title = input.title;
  if (input.notes !== undefined) set.notes = input.notes;
  if (input.priority !== undefined) set.priority = input.priority;
  if (input.estimate !== undefined) set.estimate = input.estimate;
  if (input.energy !== undefined) set.energy = input.energy;
  if (input.tags !== undefined) {
    set.tags = Array.from(new Set(input.tags.map((tag) => tag.toLowerCase())));
  }
  if (input.subtasks !== undefined) set.subtasks = input.subtasks;
  if (input.attachments !== undefined) set.attachments = input.attachments;
  if (input.favorite !== undefined) set.favorite = input.favorite;
  if (input.archived !== undefined) set.archived = input.archived;
  if (input.order !== undefined) set.order = input.order;
  if (input.dueDate !== undefined) set.dueDate = input.dueDate ? new Date(input.dueDate) : null;

  try {
    const { tasks, lists } = await getCollections();

    if (input.listId !== undefined) {
      if (input.listId && !ObjectId.isValid(input.listId)) {
        return fail("That list no longer exists.", 422, { listId: "Choose a different list." });
      }
      if (input.listId) {
        const list = await lists.findOne({ _id: new ObjectId(input.listId), userId: user.id });
        if (!list) return fail("That list no longer exists.", 422, { listId: "Choose a different list." });
      }
      set.listId = input.listId;
    }

    if (input.status !== undefined) {
      set.status = input.status;
      if (input.completedAt !== undefined) {
        set.completedAt = input.completedAt ? new Date(input.completedAt) : null;
      } else {
        set.completedAt = input.status === "done" ? new Date() : null;
      }
    } else if (input.completedAt !== undefined) {
      set.completedAt = input.completedAt ? new Date(input.completedAt) : null;
    }

    const updated = await tasks.findOneAndUpdate(
      { _id: new ObjectId(id), userId: user.id },
      { $set: set },
      { returnDocument: "after" },
    );

    if (!updated) return fail("Task not found.", 404);
    return ok({ task: toTask(updated) });
  } catch (error) {
    return serverError(error, "tasks:update");
  }
}

export async function DELETE(request: Request, context: Ctx) {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);

  const { id } = await context.params;
  if (!ObjectId.isValid(id)) return fail("Task not found.", 404);

  const permanent = new URL(request.url).searchParams.get("permanent") === "true";

  try {
    const { tasks } = await getCollections();

    if (permanent) {
      const removed = await tasks.findOneAndDelete({
        _id: new ObjectId(id),
        userId: user.id,
      });
      if (!removed) return fail("Task not found.", 404);

      await Promise.allSettled(
        (removed.attachments ?? []).map((attachment) => destroyAsset(attachment.publicId)),
      );
      return ok({ ok: true });
    }

    const now = new Date();
    const updated = await tasks.findOneAndUpdate(
      { _id: new ObjectId(id), userId: user.id },
      { $set: { deletedAt: now, updatedAt: now } },
      { returnDocument: "after" },
    );

    if (!updated) return fail("Task not found.", 404);
    return ok({ task: toTask(updated) });
  } catch (error) {
    return serverError(error, "tasks:delete");
  }
}
