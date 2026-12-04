"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Avatar } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { apiFetch } from "@/lib/api-client";
import { openCommand, openNewTask } from "@/lib/events";
import { useCurrentUser } from "./user-context";
import { ThemeToggle } from "./theme-toggle";
import { Logo } from "./logo";
import { MobileSidebar } from "./sidebar";

export function Topbar() {
  const router = useRouter();
  const { user, setUser } = useCurrentUser();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const signOut = async () => {
    setSigningOut(true);
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      router.replace("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-line bg-canvas/75 px-4 backdrop-blur-xl sm:gap-3 lg:px-8">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="grid size-9 place-items-center rounded-xl text-muted transition-colors hover:bg-surface-muted hover:text-ink lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="size-5" />
        </button>

        <div className="lg:hidden">
          <Logo compact />
        </div>

        <button
          type="button"
          onClick={openCommand}
          className="group hidden h-9.5 w-full max-w-[340px] items-center gap-2.5 rounded-xl border border-line bg-surface/70 px-3 text-sm text-muted shadow-[inset_0_1px_1px_rgba(0,0,0,0.02)] transition-colors hover:border-line-strong hover:bg-surface sm:flex"
        >
          <Search className="size-4" />
          <span className="flex-1 text-left">Search tasks, jump to a list…</span>
          <Kbd>⌘K</Kbd>
        </button>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={openCommand}
            className="grid size-9 place-items-center rounded-xl text-muted transition-colors hover:bg-surface-muted hover:text-ink sm:hidden"
            aria-label="Search"
          >
            <Search className="size-[18px]" />
          </button>

          <ThemeToggle />

          <Button
            size="sm"
            onClick={openNewTask}
            className="hidden h-9 gap-1.5 sm:inline-flex"
          >
            <Plus className="size-4" strokeWidth={2.6} />
            New task
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="ml-1 flex items-center gap-2 rounded-full p-0.5 outline-none transition-transform hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-accent/50"
                aria-label="Account menu"
              >
                <Avatar src={user?.image} name={user?.name ?? "You"} className="size-8.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel className="normal-case tracking-normal">
                <p className="truncate text-sm font-semibold text-ink">{user?.name}</p>
                <p className="truncate text-xs font-normal text-muted">{user?.email}</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/settings/profile">
                  <UserRound className="size-4 text-muted" />
                  Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/settings">
                  <Settings className="size-4 text-muted" />
                  Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                tone="danger"
                disabled={signingOut}
                onSelect={(event) => {
                  event.preventDefault();
                  void signOut();
                }}
              >
                <LogOut className="size-4" />
                {signingOut ? "Signing out…" : "Sign out"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <MobileSidebar open={drawerOpen} onOpenChange={setDrawerOpen} />
    </>
  );
}
