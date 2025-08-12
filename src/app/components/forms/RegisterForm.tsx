"use client";

import { useState } from "react";

export default function RegisterForm({
  onDone,
  switchToLogin,
}: {
  onDone: () => void;
  switchToLogin: () => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [pwd, setPwd] = useState("");
  const [wa, setWa] = useState(true);

  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setOk("");
    setLoading(true);

    const normalized = phone.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(normalized)) {
      setErr("Please enter a valid 10-digit Indian mobile number.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone: `+91${normalized}`,
          password: pwd,
          whatsappOptIn: wa,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.message || "Registration failed");
      }
      setOk("Registration successful. Please log in.");
      setTimeout(() => {
        onDone();
      }, 800);
    } catch (ex: any) {
      setErr(ex?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="space-y-3" onSubmit={submit}>
      <div className="text-lg font-bold">Create your account</div>
      <input
        type="text"
        required
        placeholder="Full name"
        className="h-10 w-full rounded-xl border px-3 text-sm"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        type="email"
        required
        placeholder="Email"
        className="h-10 w-full rounded-xl border px-3 text-sm"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <div className="flex">
        <span className="inline-flex items-center justify-center h-10 px-3 rounded-l-xl border border-r-0 bg-slate-50 text-sm">
          +91
        </span>
        <input
          type="tel"
          inputMode="numeric"
          required
          placeholder="10-digit mobile number"
          className="h-10 w-full rounded-r-xl border px-3 text-sm"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          maxLength={10}
        />
      </div>
      <input
        type="password"
        required
        placeholder="Password"
        className="h-10 w-full rounded-xl border px-3 text-sm"
        value={pwd}
        onChange={(e) => setPwd(e.target.value)}
      />
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={wa}
          onChange={(e) => setWa(e.target.checked)}
        />
        Send me order updates on WhatsApp
      </label>

      {err && <div className="text-red-600 text-sm">{err}</div>}
      {ok && <div className="text-green-700 text-sm">{ok}</div>}

      <button
        type="submit"
        disabled={loading}
        className="w-full h-10 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-black/90"
      >
        {loading ? "Registering..." : "Register"}
      </button>

      <p className="text-xs text-slate-500">
        Already have an account?{" "}
        <button type="button" className="underline" onClick={switchToLogin}>
          Login
        </button>
      </p>
    </form>
  );
}
