import { getCollections } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import { replaySchema } from "@/lib/validators";
import { fail, ok, readJson, fieldErrors, firstIssue, serverError } from "@/lib/api";
import { toReplay } from "@/lib/mappers";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);

  try {
    const { replays } = await getCollections();
    const docs = await replays
      .find({ userId: user.id })
      .sort({ date: -1 })
      .limit(90)
      .toArray();

    return ok({ replays: docs.map(toReplay) });
  } catch (error) {
    return serverError(error, "replays:list");
  }
}

export async function PUT(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);

  const body = await readJson(request);
  const parsed = replaySchema.safeParse(body);
  if (!parsed.success) {
    return fail(firstIssue(parsed.error), 422, fieldErrors(parsed.error));
  }

  const { date, reflection, mood } = parsed.data;

  try {
    const { replays } = await getCollections();
    const now = new Date();

    const doc = await replays.findOneAndUpdate(
      { userId: user.id, date },
      {
        $set: {
          reflection: reflection?.trim() ?? "",
          mood: mood ?? null,
          updatedAt: now,
        },
        $setOnInsert: { userId: user.id, date, createdAt: now },
      },
      { upsert: true, returnDocument: "after" },
    );

    if (!doc) return fail("Couldn't save that replay.", 500);
    return ok({ replay: toReplay(doc) });
  } catch (error) {
    return serverError(error, "replays:save");
  }
}
