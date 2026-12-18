import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getCollections } from "@/lib/mongodb";
import { createSession } from "@/lib/auth";
import { DEFAULT_SETTINGS } from "@/lib/constants";
import { createDefaultLists } from "@/lib/lists";
import {
  fetchGoogleProfile,
  isGoogleConfigured,
  OAUTH_STATE_COOKIE,
  OAUTH_VERIFIER_COOKIE,
  safeEqual,
  type GoogleProfile,
} from "@/lib/google";

type SignInResult = { ok: true; userId: string } | { ok: false; code: string };

function isDuplicateKey(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

async function signInWithGoogle(profile: GoogleProfile): Promise<SignInResult> {
  const { users } = await getCollections();
  const now = new Date();

  const byGoogleId = await users.findOne({ googleId: profile.sub });
  if (byGoogleId) return { ok: true, userId: byGoogleId._id.toHexString() };

  const byEmail = await users.findOne({ email: profile.email });
  if (byEmail) {
    if (byEmail.googleId && byEmail.googleId !== profile.sub) {
      return { ok: false, code: "google_conflict" };
    }

    await users.updateOne(
      { _id: byEmail._id },
      {
        $set: {
          googleId: profile.sub,
          emailVerified: true,
          ...(byEmail.image ? {} : { image: profile.picture }),
          updatedAt: now,
        },
      },
    );

    return { ok: true, userId: byEmail._id.toHexString() };
  }

  try {
    const result = await users.insertOne({
      name: profile.name,
      email: profile.email,
      passwordHash: null,
      googleId: profile.sub,
      emailVerified: true,
      image: profile.picture,
      imagePublicId: null,
      settings: DEFAULT_SETTINGS,
      createdAt: now,
      updatedAt: now,
    });

    const userId = result.insertedId.toHexString();
    await createDefaultLists(userId);
    return { ok: true, userId };
  } catch (error) {
    // A parallel callback may have created the account between our lookups.
    if (isDuplicateKey(error)) {
      const retry = await users.findOne({ email: profile.email });
      if (retry) {
        await users.updateOne(
          { _id: retry._id },
          { $set: { googleId: profile.sub, emailVerified: true, updatedAt: now } },
        );
        return { ok: true, userId: retry._id.toHexString() };
      }
    }
    throw error;
  }
}

export async function GET(request: Request) {
  const store = await cookies();
  const stateCookie = store.get(OAUTH_STATE_COOKIE)?.value;
  const verifier = store.get(OAUTH_VERIFIER_COOKIE)?.value;
  store.delete(OAUTH_STATE_COOKIE);
  store.delete(OAUTH_VERIFIER_COOKIE);

  const fail = (code: string) =>
    NextResponse.redirect(new URL(`/login?error=${code}`, request.url), 302);

  if (!isGoogleConfigured()) return fail("google_not_configured");

  const params = new URL(request.url).searchParams;
  const oauthError = params.get("error");
  if (oauthError) {
    return fail(oauthError === "access_denied" ? "google_denied" : "google_failed");
  }

  const code = params.get("code");
  const state = params.get("state");
  if (!code || !state || !stateCookie || !verifier || !safeEqual(state, stateCookie)) {
    return fail("google_state");
  }

  let profile: GoogleProfile | null = null;
  try {
    profile = await fetchGoogleProfile(code, verifier);
  } catch (error) {
    console.error("[dayflow] Google OAuth exchange failed:", error);
    return fail("google_failed");
  }

  if (!profile) return fail("google_failed");
  if (!profile.emailVerified) return fail("google_unverified");

  try {
    const result = await signInWithGoogle(profile);
    if (!result.ok) return fail(result.code);

    await createSession(result.userId);
    return NextResponse.redirect(new URL("/today", request.url), 302);
  } catch (error) {
    console.error("[dayflow] Google sign-in failed:", error);
    return fail("google_failed");
  }
}
