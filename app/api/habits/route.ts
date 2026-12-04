import { ObjectId } from "mongodb";
import { getCollections } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import { habitCreateSchema } from "@/lib/validators";
import { fail, ok, readJson, fieldErrors, firstIssue, serverError } from "@/lib/api";
import { toHabit } from "@/lib/mappers";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);

  try {
    const { habits } = await getCollections();
    const docs = await habits
      .find({ userId: user.id })
      .sort({ order: 1, createdAt: 1 })
      .limit(200)
      .toArray();

    return ok({ habits: docs.map(toHabit) });
  } catch (error) {
    return serverError(error, "habits:list");
  }
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);

  const body = await readJson(request);
  const parsed = habitCreateSchema.safeParse(body);
  if (!parsed.success) {
    return fail(firstIssue(parsed.error), 422, fieldErrors(parsed.error));
  }

  const input = parsed.data;

  try {
    const { habits } = await getCollections();
    const count = await habits.countDocuments({ userId: user.id });
    if (count >= 60) {
      return fail("You've reached the habit limit. Remove one to add another.", 409);
    }

    const now = new Date();
    const result = await habits.insertOne({
      userId: user.id,
      name: input.name,
      emoji: input.emoji ?? "🌱",
      color: input.color ?? "#7c5cff",
      cadence: input.cadence ?? "daily",
      targetPerWeek: input.targetPerWeek ?? (input.cadence === "weekdays" ? 5 : 7),
      checkins: [],
      order: (count + 1) * 1024,
      archived: false,
      createdAt: now,
      updatedAt: now,
    });

    const doc = await habits.findOne({ _id: new ObjectId(result.insertedId) });
    if (!doc) return fail("Couldn't create that habit.", 500);

    return ok({ habit: toHabit(doc) }, 201);
  } catch (error) {
    return serverError(error, "habits:create");
  }
}
