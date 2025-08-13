// src/app/contexts/auth-modal.tsx
"use client";

import { createContext, useContext, useCallback, useState, useEffect } from "react";

type Tab = "login" | "register";

type AuthModalState = {
  open: boolean;
  tab: Tab;
  openLogin: () => void;
  openRegister: () => void;
  close: () => void;
};

const AuthModalCtx = createContext<AuthModalState | null>(null);

export function AuthModalProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("login");

  const openLogin = useCallback(() => { setTab("login"); setOpen(true); }, []);
  const openRegister = useCallback(() => { setTab("register"); setOpen(true); }, []);
  const close = useCallback(() => setOpen(false), []);

  // Close on ESC
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  return (
    <AuthModalCtx.Provider value={{ open, tab, openLogin, openRegister, close }}>
      {children}
    </AuthModalCtx.Provider>
  );
}

export function useAuthModal() {
  const ctx = useContext(AuthModalCtx);
  if (!ctx) throw new Error("useAuthModal must be used inside <AuthModalProvider>");
  return ctx;
}
