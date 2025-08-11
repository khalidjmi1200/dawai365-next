// src/app/account/change-password/ChangePasswordClient.tsx
"use client";

import { useState } from "react";

export default function ChangePasswordClient() {
  const [cur, setCur] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ t: "ok" | "err"; m: string } | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);

    if (pw.length < 8) {
      setMsg({ t: "err", m: "New password must be at least 8 characters." });
      return;
    }
    if (pw !== pw2) {
      setMsg({ t: "err", m: "Passwords do not match." });
      return;
    }

    setLoading(true);
    try {
      const r = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ current_password: cur, new_password: pw }),
      });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        throw new Error(j?.message || "Change password failed");
      }
      setMsg({ t: "ok", m: "Password updated successfully." });
      setCur(""); setPw(""); setPw2("");
    } catch (e: any) {
      setMsg({ t: "err", m: e?.message || "Change password failed" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-md space-y-3">
      <h1 className="text-lg font-semibold">Change password</h1>

      <label className="block">
        <div className="mb-1 text-xs text-slate-600">Current password</div>
        <input
          type="password"
          className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-slate-400"
          value={cur}
          onChange={(e) => setCur(e.target.value)}
          required
        />
      </label>

      <label className="block">
        <div className="mb-1 text-xs text-slate-600">New password</div>
        <input
          type="password"
          className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-slate-400"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          required
          minLength={8}
        />
      </label>

      <label className="block">
        <div className="mb-1 text-xs text-slate-600">Confirm new password</div>
        <input
          type="password"
          className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-slate-400"
          value={pw2}
          onChange={(e) => setPw2(e.target.value)}
          required
          minLength={8}
        />
      </label>

      {msg && (
        <div
          className={`rounded-lg px-3 py-2 text-sm ${
            msg.t === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
          }`}
        >
          {msg.m}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className={`rounded-xl bg-slate-900 px-4 py-2 text-sm text-white hover:bg-black ${
          loading ? "opacity-60" : ""
        }`}
      >
        {loading ? "Saving…" : "Save password"}
      </button>
    </form>
  );
}
