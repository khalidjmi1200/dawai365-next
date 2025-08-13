// src/app/reset-password/page.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type Me = { email?: string } | null;

function maskEmail(e?: string) {
  if (!e) return "";
  const [user, domain] = e.split("@");
  if (!domain) return e;
  const keep = Math.max(1, Math.floor(user.length / 3));
  return `${user.slice(0, keep)}***@${domain}`;
}

export default function ResetPasswordPage() {
  const search = useSearchParams();
  const router = useRouter();

  const urlEmail = (search.get("email") || "").trim();
  const urlToken = (search.get("token") || "").trim();

  const [me, setMe] = useState<Me>(null);
  const [email, setEmail] = useState(urlEmail);
  const [token, setToken] = useState(urlToken);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [sending, setSending] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [tokenInvalid, setTokenInvalid] = useState(false);

  const isAuthed = !!me?.email;
  const effectiveEmail = email || me?.email || "";
  const hasToken = !!token;

  // hydrate current user (to mask/show email)
  useEffect(() => {
    (async () => {
      try {
        const r = await fetch("/api/auth/me", { cache: "no-store" });
        const j = await r.json().catch(() => ({}));
        if (j?.customer?.email) {
          setMe({ email: j.customer.email });
          if (!email) setEmail(j.customer.email);
        }
      } catch {}
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // strip token from URL bar for privacy, keep it in state
  useEffect(() => {
    if (!urlToken) return;
    const qs = new URLSearchParams();
    if (urlEmail) qs.set("email", urlEmail);
    router.replace(`/reset-password${qs.toString() ? `?${qs}` : ""}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlToken]);

  const canRequestEmail = useMemo(() => !!effectiveEmail && !sending, [effectiveEmail, sending]);
  const canSubmit = useMemo(
    () => hasToken && !!password && password === confirm && !submitting,
    [hasToken, password, confirm, submitting]
  );

  async function onRequestEmail(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setSending(true);
    try {
      const r = await fetch("/api/auth/request-password-reset", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: effectiveEmail || undefined }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j?.message || "Failed to request reset email");
      if (j?.token) setToken(j.token); // some dev setups return token
      setMessage({ type: "success", text: "If the email exists, we sent a reset link." });
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message || "Failed to request reset email" });
    } finally {
      setSending(false);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setTokenInvalid(false);
    setSubmitting(true);
    try {
      const r = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token, password, email: effectiveEmail || undefined }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        const msg = (j?.message || "").toLowerCase();
        if (r.status === 401 || msg.includes("invalid token") || msg.includes("expired")) {
          setTokenInvalid(true);
          throw new Error("This reset link has expired or is invalid.");
        }
        throw new Error(j?.message || "Reset failed");
      }
      setMessage({ type: "success", text: "Password updated. Redirecting…" });
      setTimeout(() => router.replace("/"), 800);
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message || "Reset failed" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl border bg-white p-6 shadow-sm">
      <h1 className="text-lg font-semibold">Reset password</h1>

      {!hasToken ? (
        // ===== Request mode (no token) =====
        <form onSubmit={onRequestEmail} className="mt-4 space-y-3">
          {isAuthed ? (
            <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
              We’ll send the reset link to <span className="font-medium">{maskEmail(me!.email)}</span>
            </div>
          ) : (
            <label className="block">
              <div className="mb-1 text-xs font-medium text-slate-600">Email</div>
              <input
                type="email"
                className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                value={effectiveEmail}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </label>
          )}

          <button
            type="submit"
            disabled={!canRequestEmail}
            className={[
              "w-full rounded-xl border px-3 py-2 text-sm",
              canRequestEmail ? "hover:bg-gray-50" : "opacity-60 cursor-not-allowed",
            ].join(" ")}
          >
            {sending ? "Sending…" : "Send reset email"}
          </button>

          {message && (
            <div
              className={[
                "mt-2 rounded-lg px-3 py-2 text-sm",
                message.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700",
              ].join(" ")}
            >
              {message.text}
            </div>
          )}
        </form>
      ) : (
        // ===== Complete mode (token present) =====
        <form onSubmit={onSubmit} className="mt-4 space-y-3">
          <div className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
            Reset link verified{effectiveEmail ? ` for ${maskEmail(effectiveEmail)}` : ""}.
          </div>

          <label className="block">
            <div className="mb-1 text-xs font-medium text-slate-600">New password</div>
            <input
              type="password"
              className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
              required
              minLength={8}
            />
          </label>

          <label className="block">
            <div className="mb-1 text-xs font-medium text-slate-600">Confirm new password</div>
            <input
              type="password"
              className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
              required
              minLength={8}
            />
          </label>

          <button
            type="submit"
            disabled={!canSubmit}
            className={[
              "w-full rounded-xl bg-slate-900 px-3 py-2 text-sm text-white",
              canSubmit ? "hover:bg-black" : "opacity-60 cursor-not-allowed",
            ].join(" ")}
          >
            {submitting ? "Updating…" : "Update password"}
          </button>

          {message && (
            <div
              className={[
                "mt-2 rounded-lg px-3 py-2 text-sm",
                message.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700",
              ].join(" ")}
            >
              {message.text}
            </div>
          )}

          {/* 👇 This is the new block you asked about */}
          {message?.type === "error" && tokenInvalid && (
            <div className="mt-2">
              <button
                type="button"
                onClick={onRequestEmail}
                className="text-xs underline text-slate-700 hover:text-slate-900"
                disabled={sending || !effectiveEmail}
              >
                Send a fresh reset link to {maskEmail(effectiveEmail)}
              </button>
            </div>
          )}
        </form>
      )}
    </div>
  );
}
