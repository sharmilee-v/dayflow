import { ObjectId } from "mongodb";
import { getCollections } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import { listCreateSchema } from "@/lib/validators";
import { fail, ok, readJson, fieldErrors, firstIssue, serverError } from "@/lib/api";
import { toList } from "@/lib/mappers";
import { nextListOrder } from "@/lib/lists";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);

  try {
    const { lists } = await getCollections();
    const docs = await lists.find({ userId: user.id }).sort({ order: 1 }).toArray();
    return ok({ lists: docs.map(toList) });
  } catch (error) {
    return serverError(error, "lists:list");
  }
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);

  const body = await readJson(request);
  const parsed = listCreateSchema.safeParse(body);
  if (!parsed.success) {
    return fail(firstIssue(parsed.error), 422, fieldErrors(parsed.error));
  }

  try {
    const { lists } = await getCollections();
    const order = await nextListOrder(user.id);
    const now = new Date();
    const _id = new ObjectId();

    const doc = {
      _id,
      userId: user.id,
      name: parsed.data.name,
      color: parsed.data.color,
      emoji: parsed.data.emoji,
      order,
      createdAt: now,
      updatedAt: now,
    };

    await lists.insertOne(doc);
    return ok({ list: toList(doc) }, 201);
  } catch (error) {
    return serverError(error, "lists:create");
  }
}
