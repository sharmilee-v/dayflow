import type { Metadata } from "next";
import { PreferencesForm } from "@/components/settings/preferences-form";

export const metadata: Metadata = {
  title: "Preferences",
};

export default function SettingsPage() {
  return <PreferencesForm />;
}
