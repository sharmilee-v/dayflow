import { ObjectId } from "mongodb";
import { getCollections } from "@/lib/mongodb";
import { createSession, hashPassword } from "@/lib/auth";
import { registerSchema } from "@/lib/validators";
import { fail, ok, readJson, fieldErrors, firstIssue, serverError } from "@/lib/api";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { DEFAULT_SETTINGS } from "@/lib/constants";
import { createDefaultLists } from "@/lib/lists";

export async function POST(request: Request) {
  const limit = rateLimit(clientKey(request, "register"), 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return fail("Too many attempts. Please try again in a few minutes.", 429);
  }

  const body = await readJson(request);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return fail(firstIssue(parsed.error), 422, fieldErrors(parsed.error));
  }

  const { name, email, password } = parsed.data;

  try {
    const { users } = await getCollections();
    const existing = await users.findOne({ email });
    if (existing) {
      return fail("An account with this email already exists.", 409, {
        email: "This email is already registered.",
      });
    }

    const now = new Date();
    const passwordHash = await hashPassword(password);

    const result = await users.insertOne({
      name,
      email,
      passwordHash,
      image: null,
      imagePublicId: null,
      settings: DEFAULT_SETTINGS,
      createdAt: now,
      updatedAt: now,
    });

    const userId = new ObjectId(result.insertedId).toHexString();
    await createDefaultLists(userId);
    await createSession(userId);

    return ok({ ok: true }, 201);
  } catch (error) {
    if (typeof error === "object" && error && "code" in error && error.code === 11000) {
      return fail("An account with this email already exists.", 409, {
        email: "This email is already registered.",
      });
    }
    return serverError(error, "register");
  }
}
