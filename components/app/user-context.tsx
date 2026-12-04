"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import type { SessionUser } from "@/lib/types";

interface UserContextValue {
  user: SessionUser | null;
  setUser: (user: SessionUser | null) => void;
  refresh: () => Promise<void>;
}

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({
  initialUser,
  children,
}: {
  initialUser: SessionUser;
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<SessionUser | null>(initialUser);

  const refresh = useCallback(async () => {
    try {
      const data = await apiFetch<{ user: SessionUser | null }>("/api/auth/session");
      setUser(data.user);
    } catch {
      // Keep the current user on transient failures.
    }
  }, []);

  const value = useMemo(() => ({ user, setUser, refresh }), [user, refresh]);

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useCurrentUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useCurrentUser must be used inside <UserProvider>");
  }
  return context;
}
