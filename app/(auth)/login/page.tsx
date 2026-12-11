import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Dayflow and pick up your momentum.",
};

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/today");

  return <AuthForm mode="login" />;
}
