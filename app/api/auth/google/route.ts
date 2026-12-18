import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  createOAuthState,
  googleAuthUrl,
  isGoogleConfigured,
  OAUTH_COOKIE_MAX_AGE,
  OAUTH_STATE_COOKIE,
  OAUTH_VERIFIER_COOKIE,
} from "@/lib/google";

function loginError(request: Request, code: string) {
  return NextResponse.redirect(new URL(`/login?error=${code}`, request.url), 302);
}

export async function GET(request: Request) {
  if (!isGoogleConfigured()) {
    return loginError(request, "google_not_configured");
  }

  const { state, verifier, challenge } = createOAuthState();
  const store = await cookies();
  const options = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: OAUTH_COOKIE_MAX_AGE,
  };

  store.set(OAUTH_STATE_COOKIE, state, options);
  store.set(OAUTH_VERIFIER_COOKIE, verifier, options);

  return NextResponse.redirect(googleAuthUrl({ state, challenge }), 302);
}
