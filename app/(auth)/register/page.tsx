import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create your Dayflow account and start building momentum.",
};

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
