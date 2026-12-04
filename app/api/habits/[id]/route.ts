import { ObjectId } from "mongodb";
import { getCollections } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import { habitCheckSchema, habitUpdateSchema } from "@/lib/validators";
import { fail, ok, readJson, fieldErrors, firstIssue, serverError } from "@/lib/api";
import { toHabit } from "@/lib/mappers";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Ctx) {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);

  const { id } = await context.params;
  if (!ObjectId.isValid(id)) return fail("Habit not found.", 404);

  const body = await readJson(request);
  const raw = body && typeof body === "object" ? (body as Record<string, unknown>) : null;
  if (!raw) return fail("That request looked invalid.", 422);

  try {
    const { habits } = await getCollections();

    // Check-in toggle path: { date, done? }
    if (typeof raw.date === "string") {
      const parsed = habitCheckSchema.safeParse(raw);
      if (!parsed.success) {
        return fail(firstIssue(parsed.error), 422, fieldErrors(parsed.error));
      }

      const habit = await habits.findOne({ _id: new ObjectId(id), userId: user.id });
      if (!habit) return fail("Habit not found.", 404);

      const set = new Set(Array.isArray(habit.checkins) ? habit.checkins : []);
      const { date } = parsed.data;
      const shouldCheck = parsed.data.done ?? !set.has(date);
      if (shouldCheck) set.add(date);
      else set.delete(date);

      const checkins = [...set].sort();
      const updatedAt = new Date();
      await habits.updateOne(
        { _id: habit._id, userId: user.id },
        { $set: { checkins, updatedAt } },
      );

      return ok({ habit: toHabit({ ...habit, checkins, updatedAt }) });
    }

    const parsed = habitUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      return fail(firstIssue(parsed.error), 422, fieldErrors(parsed.error));
    }

    const set: Record<string, unknown> = { updatedAt: new Date() };
    if (parsed.data.name !== undefined) set.name = parsed.data.name;
    if (parsed.data.emoji !== undefined) set.emoji = parsed.data.emoji;
    if (parsed.data.color !== undefined) set.color = parsed.data.color;
    if (parsed.data.cadence !== undefined) set.cadence = parsed.data.cadence;
    if (parsed.data.targetPerWeek !== undefined) set.targetPerWeek = parsed.data.targetPerWeek;
    if (parsed.data.order !== undefined) set.order = parsed.data.order;
    if (parsed.data.checkins !== undefined) set.checkins = parsed.data.checkins;

    const updated = await habits.findOneAndUpdate(
      { _id: new ObjectId(id), userId: user.id },
      { $set: set },
      { returnDocument: "after" },
    );
    if (!updated) return fail("Habit not found.", 404);

    return ok({ habit: toHabit(updated) });
  } catch (error) {
    return serverError(error, "habits:update");
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);

  const { id } = await context.params;
  if (!ObjectId.isValid(id)) return fail("Habit not found.", 404);

  try {
    const { habits } = await getCollections();
    const removed = await habits.findOneAndDelete({ _id: new ObjectId(id), userId: user.id });
    if (!removed) return fail("Habit not found.", 404);

    return ok({ ok: true });
  } catch (error) {
    return serverError(error, "habits:delete");
  }
}
