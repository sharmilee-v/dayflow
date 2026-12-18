import { ObjectId } from "mongodb";
import { getCollections } from "@/lib/mongodb";
import { getCurrentUser, hashPassword, verifyPassword } from "@/lib/auth";
import { changePasswordSchema } from "@/lib/validators";
import { fail, ok, readJson, fieldErrors, firstIssue, serverError } from "@/lib/api";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);

  const body = await readJson(request);
  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return fail(firstIssue(parsed.error), 422, fieldErrors(parsed.error));
  }

  try {
    const { users } = await getCollections();
    const doc = await users.findOne({ _id: new ObjectId(user.id) });
    if (!doc) return fail("Account not found.", 404);

    if (!doc.passwordHash) {
      return fail(
        "This account signs in with Google. Use “Forgot password” on the sign-in page to add a password.",
        400,
        { currentPassword: "This account doesn't have a password yet." },
      );
    }

    const valid = await verifyPassword(parsed.data.currentPassword, doc.passwordHash);
    if (!valid) {
      return fail("Current password is incorrect.", 400, {
        currentPassword: "That password doesn't match.",
      });
    }

    await users.updateOne(
      { _id: new ObjectId(user.id) },
      { $set: { passwordHash: await hashPassword(parsed.data.newPassword), updatedAt: new Date() } },
    );

    return ok({ ok: true });
  } catch (error) {
    return serverError(error, "me:password");
  }
}
