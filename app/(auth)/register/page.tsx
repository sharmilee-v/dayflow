import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create your Dayflow account and start building momentum.",
};

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect("/today");

  return <AuthForm mode="register" />;
}
