import { createHash, randomBytes } from "node:crypto";
import { getCollections } from "@/lib/mongodb";
import { forgotPasswordSchema } from "@/lib/validators";
import { fail, ok, readJson, fieldErrors, firstIssue, serverError } from "@/lib/api";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { RESET_TOKEN_TTL_MS } from "@/lib/constants";
import { appUrl, sendPasswordResetEmail } from "@/lib/email";

const GENERIC =
  "If an account exists for that email, a reset link is on its way. Check your inbox and spam folder.";

export async function POST(request: Request) {
  const body = await readJson(request);
  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return fail(firstIssue(parsed.error), 422, fieldErrors(parsed.error));
  }

  const { email } = parsed.data;
  const limit = rateLimit(clientKey(request, `forgot:${email}`), 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return fail("Too many reset requests. Please wait a few minutes and try again.", 429);
  }

  try {
    const { users } = await getCollections();
    const user = await users.findOne({ email });

    // Never reveal whether an account exists.
    if (!user) {
      return ok({ ok: true, message: GENERIC, emailSent: false });
    }

    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

    await users.updateOne(
      { _id: user._id },
      {
        $set: {
          resetTokenHash: tokenHash,
          resetTokenExpiresAt: expiresAt,
          updatedAt: new Date(),
        },
      },
    );

    const resetUrl = `${appUrl()}/reset-password?token=${token}`;
    const result = await sendPasswordResetEmail({
      to: email,
      name: user.name,
      resetUrl,
      expiresMinutes: Math.round(RESET_TOKEN_TTL_MS / 60_000),
    });

    // In development without an email provider, hand the link back so it can be tested.
    const devResetUrl =
      !result.sent && process.env.NODE_ENV !== "production" ? resetUrl : undefined;

    return ok({
      ok: true,
      message: GENERIC,
      emailSent: result.sent,
      ...(devResetUrl ? { devResetUrl } : {}),
    });
  } catch (error) {
    return serverError(error, "auth:forgot-password");
  }
}
