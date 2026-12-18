import { getCollections } from "@/lib/mongodb";
import { createSession, verifyPassword } from "@/lib/auth";
import { loginSchema } from "@/lib/validators";
import { fail, ok, readJson, fieldErrors, firstIssue, serverError } from "@/lib/api";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const body = await readJson(request);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return fail(firstIssue(parsed.error), 422, fieldErrors(parsed.error));
  }

  const { email, password } = parsed.data;
  const limit = rateLimit(clientKey(request, `login:${email}`), 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return fail("Too many sign-in attempts. Please wait a few minutes.", 429);
  }

  try {
    const { users } = await getCollections();
    const user = await users.findOne({ email });

    if (user && !user.passwordHash) {
      return fail("This account uses Google sign-in. Continue with Google instead.", 401);
    }

    if (!user || !user.passwordHash || !(await verifyPassword(password, user.passwordHash))) {
      return fail("Email or password is incorrect.", 401);
    }

    await createSession(user._id.toHexString());
    return ok({ ok: true });
  } catch (error) {
    return serverError(error, "login");
  }
}
