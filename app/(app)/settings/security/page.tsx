import type { Metadata } from "next";
import { PasswordForm } from "@/components/settings/password-form";

export const metadata: Metadata = {
  title: "Security",
};

export default function SecuritySettingsPage() {
  return <PasswordForm />;
}
