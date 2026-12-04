import { ObjectId } from "mongodb";
import { getCollections, type UserDoc } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import { profileSchema } from "@/lib/validators";
import { fail, ok, readJson, fieldErrors, firstIssue, serverError } from "@/lib/api";
import { toSessionUser } from "@/lib/mappers";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);
  return ok({ user });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);

  const body = await readJson(request);
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return fail(firstIssue(parsed.error), 422, fieldErrors(parsed.error));
  }

  const input = parsed.data;
  const set: Record<string, unknown> = { updatedAt: new Date() };

  if (input.name !== undefined) set.name = input.name;
  if (input.image !== undefined) set.image = input.image;
  if (input.imagePublicId !== undefined) set.imagePublicId = input.imagePublicId;

  if (input.settings) {
    for (const [key, value] of Object.entries(input.settings)) {
      if (value !== undefined) set[`settings.${key}`] = value;
    }
  }

  try {
    const { users } = await getCollections();
    const updated = await users.findOneAndUpdate(
      { _id: new ObjectId(user.id) },
      { $set: set },
      { returnDocument: "after" },
    );
    if (!updated) return fail("Account not found.", 404);

    return ok({ user: toSessionUser(updated as UserDoc & { _id: ObjectId }) });
  } catch (error) {
    return serverError(error, "me:update");
  }
}
