import { ObjectId } from "mongodb";
import { getCollections } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import { listUpdateSchema } from "@/lib/validators";
import { fail, ok, readJson, fieldErrors, firstIssue, serverError } from "@/lib/api";
import { toList } from "@/lib/mappers";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Ctx) {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);

  const { id } = await context.params;
  if (!ObjectId.isValid(id)) return fail("List not found.", 404);

  const body = await readJson(request);
  const parsed = listUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return fail(firstIssue(parsed.error), 422, fieldErrors(parsed.error));
  }

  const set: Record<string, unknown> = { updatedAt: new Date() };
  if (parsed.data.name !== undefined) set.name = parsed.data.name;
  if (parsed.data.color !== undefined) set.color = parsed.data.color;
  if (parsed.data.emoji !== undefined) set.emoji = parsed.data.emoji;
  if (parsed.data.order !== undefined) set.order = parsed.data.order;

  try {
    const { lists } = await getCollections();
    const updated = await lists.findOneAndUpdate(
      { _id: new ObjectId(id), userId: user.id },
      { $set: set },
      { returnDocument: "after" },
    );
    if (!updated) return fail("List not found.", 404);
    return ok({ list: toList(updated) });
  } catch (error) {
    return serverError(error, "lists:update");
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);

  const { id } = await context.params;
  if (!ObjectId.isValid(id)) return fail("List not found.", 404);

  try {
    const { lists, tasks } = await getCollections();
    const list = await lists.findOneAndDelete({ _id: new ObjectId(id), userId: user.id });
    if (!list) return fail("List not found.", 404);

    // Tasks keep living; they move to the Inbox.
    await tasks.updateMany(
      { userId: user.id, listId: id },
      { $set: { listId: null, updatedAt: new Date() } },
    );

    return ok({ ok: true });
  } catch (error) {
    return serverError(error, "lists:delete");
  }
}
