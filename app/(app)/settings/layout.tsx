import type { Metadata } from "next";
import { SettingsNav } from "@/components/settings/settings-nav";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="animate-rise space-y-6">
      <header>
        <p className="text-2xs font-semibold uppercase tracking-[0.18em] text-muted">Your space</p>
        <h1 className="mt-1.5 font-display text-[1.9rem] font-bold leading-tight tracking-tight text-ink sm:text-[2.2rem]">
          Settings
        </h1>
        <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
          Tune Dayflow to the way you actually work. Everything saves to your account.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[200px_minmax(0,1fr)]">
        <SettingsNav />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
