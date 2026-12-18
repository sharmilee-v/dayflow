import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export const GOOGLE_AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
export const GOOGLE_TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
export const GOOGLE_USERINFO_ENDPOINT = "https://openidconnect.googleapis.com/v1/userinfo";

export const OAUTH_STATE_COOKIE = "dayflow_oauth_state";
export const OAUTH_VERIFIER_COOKIE = "dayflow_oauth_verifier";
export const OAUTH_COOKIE_MAX_AGE = 10 * 60; // 10 minutes

export function isGoogleConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export function googleRedirectUri() {
  const explicit = process.env.GOOGLE_REDIRECT_URI;
  if (explicit) return explicit;
  const base = (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.APP_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");
  return `${base}/api/auth/google/callback`;
}

export function createOAuthState() {
  const state = randomBytes(32).toString("base64url");
  const verifier = randomBytes(48).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  return { state, verifier, challenge };
}

export function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function googleAuthUrl({ state, challenge }: { state: string; challenge: string }) {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID ?? "",
    redirect_uri: googleRedirectUri(),
    response_type: "code",
    scope: "openid email profile",
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
    prompt: "select_account",
    access_type: "online",
  });
  return `${GOOGLE_AUTH_ENDPOINT}?${params.toString()}`;
}

export interface GoogleProfile {
  sub: string;
  email: string;
  emailVerified: boolean;
  name: string;
  picture: string | null;
}

export async function fetchGoogleProfile(
  code: string,
  verifier: string,
): Promise<GoogleProfile | null> {
  const tokenResponse = await fetch(GOOGLE_TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID ?? "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      redirect_uri: googleRedirectUri(),
      grant_type: "authorization_code",
      code_verifier: verifier,
    }),
    cache: "no-store",
  });

  if (!tokenResponse.ok) {
    const detail = await tokenResponse.text().catch(() => "");
    console.error(
      "[dayflow] Google token exchange failed:",
      tokenResponse.status,
      detail.slice(0, 300),
    );
    return null;
  }

  const token = (await tokenResponse.json()) as { access_token?: string };
  if (!token.access_token) return null;

  const infoResponse = await fetch(GOOGLE_USERINFO_ENDPOINT, {
    headers: { Authorization: `Bearer ${token.access_token}` },
    cache: "no-store",
  });

  if (!infoResponse.ok) {
    console.error("[dayflow] Google userinfo request failed:", infoResponse.status);
    return null;
  }

  const info = (await infoResponse.json()) as {
    sub?: string;
    email?: string;
    email_verified?: boolean | string;
    name?: string;
    picture?: string;
  };

  if (!info.sub || !info.email) return null;

  const email = info.email.trim().toLowerCase();
  const name =
    (typeof info.name === "string" && info.name.trim()) || email.split("@")[0] || "Friend";
  const picture =
    typeof info.picture === "string" && info.picture.startsWith("https://")
      ? info.picture
      : typeof info.picture === "string" && info.picture.startsWith("http://")
        ? info.picture.replace(/^http:\/\//, "https://")
        : null;

  return {
    sub: info.sub,
    email,
    emailVerified: info.email_verified === true || info.email_verified === "true",
    name: name.slice(0, 60),
    picture,
  };
}
