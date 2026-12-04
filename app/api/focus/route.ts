import { ObjectId } from "mongodb";
import { getCollections } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import { focusSessionSchema } from "@/lib/validators";
import { fail, ok, readJson, fieldErrors, firstIssue, serverError } from "@/lib/api";
import { toFocusSession } from "@/lib/mappers";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);

  try {
    const { focusSessions } = await getCollections();
    const docs = await focusSessions
      .find({ userId: user.id })
      .sort({ endedAt: -1 })
      .limit(300)
      .toArray();

    return ok({ sessions: docs.map(toFocusSession) });
  } catch (error) {
    return serverError(error, "focus:list");
  }
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);

  const body = await readJson(request);
  const parsed = focusSessionSchema.safeParse(body);
  if (!parsed.success) {
    return fail(firstIssue(parsed.error), 422, fieldErrors(parsed.error));
  }

  const input = parsed.data;

  try {
    const { focusSessions } = await getCollections();
    const endedAt = input.endedAt ? new Date(input.endedAt) : new Date();
    const startedAt = input.startedAt
      ? new Date(input.startedAt)
      : new Date(endedAt.getTime() - input.minutes * 60_000);

    const result = await focusSessions.insertOne({
      userId: user.id,
      taskId: input.taskId ?? null,
      label: input.label?.trim() || "Focus session",
      minutes: Math.round(input.minutes * 10) / 10,
      mode: input.mode ?? "focus",
      startedAt,
      endedAt,
      createdAt: new Date(),
    });

    const doc = await focusSessions.findOne({ _id: new ObjectId(result.insertedId) });
    if (!doc) return fail("Couldn't save that session.", 500);

    return ok({ session: toFocusSession(doc) }, 201);
  } catch (error) {
    return serverError(error, "focus:create");
  }
}
