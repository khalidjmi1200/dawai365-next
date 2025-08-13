// src/app/contexts/auth-context.tsx
"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type Customer = {
  id?: string;
  email: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  metadata?: Record<string, any>;
};

type Status = "idle" | "loading" | "authenticated" | "unauthenticated";

type LoginOpts = { returnTo?: string; redirect?: boolean };
type LogoutOpts = { redirectTo?: string };

type Ctx = {
  user: Customer | null;
  status: Status;
  returnTo?: string;
  setReturnTo: (path?: string) => void;
  login: (email: string, password: string, opts?: LoginOpts) => Promise<void>;
  logout: (opts?: LogoutOpts) => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthCtx = createContext<Ctx | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const [user, setUser] = useState<Customer | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [returnTo, setReturnTo] = useState<string | undefined>(undefined);

  async function refresh() {
    try {
      setStatus((s) => (s === "idle" ? "loading" : s));
      const res = await fetch("/api/auth/me", {
        cache: "no-store",
        credentials: "include",
      });
      if (!res.ok) throw new Error("not authed");
      const { customer } = (await res.json()) as { customer: Customer };
      setUser(customer);
      setStatus("authenticated");
    } catch {
      setUser(null);
      setStatus("unauthenticated");
    }
  }

  async function login(email: string, password: string, opts?: LoginOpts) {
    setStatus("loading");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
      credentials: "include",
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setStatus("unauthenticated");
      throw new Error((j as any)?.message || "Login failed");
    }

    await refresh();

    // notify listeners
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("auth:changed"));
    }

    // redirect to intended page if provided or previously stored
    const dest = opts?.returnTo ?? returnTo;
    const shouldRedirect = opts?.redirect !== false; // default true
    if (dest && shouldRedirect) {
      setReturnTo(undefined); // consume it once
      router.replace(dest);
    }
  }

  async function logout(opts?: LogoutOpts) {
    setStatus("loading");
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
    setUser(null);
    setStatus("unauthenticated");
    setReturnTo(undefined);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("auth:changed"));
    }
    if (opts?.redirectTo) router.replace(opts?.redirectTo);
  }

  useEffect(() => {
    refresh(); // hydrate on mount
  }, []);

  const value = useMemo(
    () => ({ user, status, returnTo, setReturnTo, login, logout, refresh }),
    [user, status, returnTo]
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
