"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../contexts/auth-context";

export default function LoginForm({
  onDone,
  switchToRegister,
}: {
  onDone: () => void;
  switchToRegister: () => void;
}) {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  function goToReset() {
    const qs = email ? `?email=${encodeURIComponent(email.trim())}` : "";
    onDone?.(); // close modal
    router.push(`/reset-password${qs}`);
  }

  return (
    <form
      className="space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setErr("");
        setLoading(true);
        try {
          await login(email, pwd);
          onDone();
        } catch (ex: any) {
          setErr(ex?.message || "Login failed");
        } finally {
          setLoading(false);
        }
      }}
    >
      <div className="text-lg font-bold">Login</div>

      <input
        type="email"
        required
        placeholder="Email"
        className="h-10 w-full rounded-xl border px-3 text-sm"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <div className="space-y-1">
        <input
          type="password"
          required
          placeholder="Password"
          className="h-10 w-full rounded-xl border px-3 text-sm"
          value={pwd}
          onChange={(e) => setPwd(e.target.value)}
        />
        <button
          type="button"
          onClick={goToReset}
          className="text-xs text-slate-600 underline hover:text-slate-800"
        >
          Forgot password?
        </button>
      </div>

      {err && <div className="text-red-600 text-sm">{err}</div>}

      <button
        type="submit"
        disabled={loading}
        className="w-full h-10 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60"
      >
        {loading ? "Logging in..." : "Login"}
      </button>

      <p className="text-xs text-slate-500">
        New user?{" "}
        <button type="button" className="underline" onClick={switchToRegister}>
          Create an account
        </button>
      </p>
    </form>
  );
}
