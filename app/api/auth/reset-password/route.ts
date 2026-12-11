import { createHash } from "node:crypto";
import { getCollections } from "@/lib/mongodb";
import { destroySession, hashPassword } from "@/lib/auth";
import { resetPasswordSchema } from "@/lib/validators";
import { fail, ok, readJson, fieldErrors, firstIssue, serverError } from "@/lib/api";
import { clientKey, rateLimit } from "@/lib/rate-limit";

const INVALID_LINK = "This reset link is invalid or has expired. Request a new one.";

export async function POST(request: Request) {
  const limit = rateLimit(clientKey(request, "reset-password"), 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return fail("Too many attempts. Please wait a few minutes and try again.", 429);
  }

  const body = await readJson(request);
  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return fail(firstIssue(parsed.error), 422, fieldErrors(parsed.error));
  }

  const tokenHash = createHash("sha256").update(parsed.data.token).digest("hex");

  try {
    const { users } = await getCollections();
    const now = new Date();
    const user = await users.findOne({
      resetTokenHash: tokenHash,
      resetTokenExpiresAt: { $gt: now },
    });

    if (!user) {
      return fail(INVALID_LINK, 400, { token: "This link no longer works." });
    }

    await users.updateOne(
      { _id: user._id },
      {
        $set: {
          passwordHash: await hashPassword(parsed.data.password),
          resetTokenHash: null,
          resetTokenExpiresAt: null,
          updatedAt: now,
        },
      },
    );

    // Sign this browser out so the user lands on the login page with the new password.
    await destroySession();

    return ok({ ok: true });
  } catch (error) {
    return serverError(error, "auth:reset-password");
  }
}
