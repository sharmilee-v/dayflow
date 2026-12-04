"use client";

import { useHotkeys } from "@/hooks/use-hotkeys";
import type { SessionUser } from "@/lib/types";
import { UserProvider } from "./user-context";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { MobileNav } from "./mobile-nav";
import { CommandPalette } from "./command-palette";

export function AppShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  useHotkeys();

  return (
    <UserProvider initialUser={user}>
      <div className="relative min-h-dvh bg-canvas">
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 -z-10 bg-aurora opacity-70"
        />

        <Sidebar />

        <div className="lg:pl-[272px]">
          <Topbar />
          <main className="mx-auto w-full max-w-[1340px] px-4 pb-32 pt-7 sm:px-6 lg:px-9 lg:pb-16">
            {children}
          </main>
        </div>

        <MobileNav />
        <CommandPalette />
      </div>
    </UserProvider>
  );
}
