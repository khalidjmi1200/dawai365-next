// src/app/components/auth/AuthModal.tsx
"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useAuthModal } from "./../../../app/contexts/auth-modal";
import LoginForm from "../forms/LoginForm";
import RegisterForm from "../forms/RegisterForm";

export default function AuthModal() {
  const { open, tab, close } = useAuthModal();
  const [active, setActive] = useState<"login" | "register">(tab);

  useEffect(() => {
    if (open) setActive(tab);
  }, [open, tab]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80]">
      <div className="absolute inset-0 bg-black/40" onClick={close} />
      <div className="absolute left-1/2 top-24 -translate-x-1/2 w-[92%] max-w-[420px] rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <div className="flex gap-2">
            <button
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
                active === "login"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
              onClick={() => setActive("login")}
            >
              Login
            </button>
            <button
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
                active === "register"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
              onClick={() => setActive("register")}
            >
              Register
            </button>
          </div>
          <button className="p-1" aria-label="Close" onClick={close}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4">
          {active === "login" ? (
            <LoginForm onDone={close} switchToRegister={() => setActive("register")} />
          ) : (
            <RegisterForm onDone={() => setActive("login")} switchToLogin={() => setActive("login")} />
          )}
        </div>
      </div>
    </div>
  );
}
