"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

type Customer = {
  id?: string;
  email: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
};

type Status = "idle" | "loading" | "authenticated" | "unauthenticated";

type Ctx = {
  user: Customer | null;
  status: Status;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthCtx = createContext<Ctx | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Customer | null>(null);
  const [status, setStatus] = useState<Status>("idle");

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

  async function login(email: string, password: string) {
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
    window.dispatchEvent(new Event("auth:changed"));
  }

  async function logout() {
    setStatus("loading");
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
    setUser(null);
    setStatus("unauthenticated");
    window.dispatchEvent(new Event("auth:changed"));
  }

  useEffect(() => {
    refresh(); // hydrate on mount
  }, []);

  const value = useMemo(
    () => ({ user, status, login, logout, refresh }),
    [user, status]
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
