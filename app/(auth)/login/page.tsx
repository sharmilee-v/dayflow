import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isGoogleConfigured } from "@/lib/google";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Dayflow and pick up your momentum.",
};

const GOOGLE_ERRORS: Record<string, string> = {
  google_not_configured: "Google sign-in isn't set up yet.",
  google_denied: "Google sign-in was cancelled.",
  google_state: "Your Google sign-in expired. Please try again.",
  google_unverified: "Google couldn't verify that email address.",
  google_conflict: "This email is already linked to a different Google account.",
  google_failed: "We couldn't complete Google sign-in. Please try again.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect("/today");

  const params = await searchParams;
  const code = Array.isArray(params.error) ? params.error[0] : params.error;
  const initialError = code
    ? (GOOGLE_ERRORS[code] ?? GOOGLE_ERRORS.google_failed)
    : null;

  return (
    <AuthForm mode="login" googleEnabled={isGoogleConfigured()} initialError={initialError} />
  );
}
