"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useAuthModal } from "./../../../app/contexts/auth-modal";
import { useAuth } from "./../../../app/contexts/auth-context";
import { useRouter } from "next/navigation";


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
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${active === "login" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}
              onClick={() => setActive("login")}
            >Login</button>
            <button
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${active === "register" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}
              onClick={() => setActive("register")}
            >Register</button>
          </div>
          <button className="p-1" aria-label="Close" onClick={close}><X className="h-5 w-5" /></button>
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


function LoginForm({
  onDone,
  switchToRegister,
}: { onDone: () => void; switchToRegister: () => void }) {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  function goToReset() {
    // prefill email if user typed it
    const qs = email ? `?email=${encodeURIComponent(email.trim())}` : "";
    // close modal, then navigate
    onDone?.();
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

function RegisterForm({ onDone, switchToLogin }: { onDone: () => void; switchToLogin: () => void; }) {
  const [name, setName] = useState(""); const [email, setEmail] = useState("");
  const [phone, setPhone] = useState(""); const [pwd, setPwd] = useState("");
  const [wa, setWa] = useState(true);
  const [err, setErr] = useState(""); const [ok, setOk] = useState(""); const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(""); setOk(""); setLoading(true);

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
          name, email, phone: `+91${normalized}`, password: pwd, whatsappOptIn: wa,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.message || "Registration failed");
      }
      setOk("Registration successful. Please log in.");
      setTimeout(() => { onDone(); }, 800);
    } catch (ex: any) {
      setErr(ex?.message || "Registration failed");
    } finally { setLoading(false); }
  };

  return (
    <form className="space-y-3" onSubmit={submit}>
      <div className="text-lg font-bold">Create your account</div>
      <input type="text" required placeholder="Full name" className="h-10 w-full rounded-xl border px-3 text-sm" value={name} onChange={(e) => setName(e.target.value)} />
      <input type="email" required placeholder="Email" className="h-10 w-full rounded-xl border px-3 text-sm" value={email} onChange={(e) => setEmail(e.target.value)} />
      <div className="flex">
        <span className="inline-flex items-center justify-center h-10 px-3 rounded-l-xl border border-r-0 bg-slate-50 text-sm">+91</span>
        <input type="tel" inputMode="numeric" required placeholder="10-digit mobile number" className="h-10 w-full rounded-r-xl border px-3 text-sm" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={10} />
      </div>
      <input type="password" required placeholder="Password" className="h-10 w-full rounded-xl border px-3 text-sm" value={pwd} onChange={(e) => setPwd(e.target.value)} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={wa} onChange={(e) => setWa(e.target.checked)} />
        Send me order updates on WhatsApp
      </label>
      {err && <div className="text-red-600 text-sm">{err}</div>}
      {ok && <div className="text-green-700 text-sm">{ok}</div>}
      <button type="submit" disabled={loading} className="w-full h-10 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-black/90">
        {loading ? "Registering..." : "Register"}
      </button>
      <p className="text-xs text-slate-500">
        Already have an account? <button type="button" className="underline" onClick={switchToLogin}>Login</button>
      </p>
    </form>
  );
}
