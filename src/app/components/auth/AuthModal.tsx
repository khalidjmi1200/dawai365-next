// src/app/components/auth/AuthModal.tsx
"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useAuthModal } from "./../../../app/contexts/auth-modal";

export default function AuthModal() {
    const { open, tab, close } = useAuthModal();
    const [active, setActive] = useState<"login" | "register">(tab);

    // keep local tab in sync with context safely
    useEffect(() => {
        if (open) setActive(tab);
    }, [open, tab]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[80]">
            <div className="absolute inset-0 bg-black/40" onClick={close} />
            <div className="absolute left-1/2 top-24 -translate-x-1/2 w-[92%] max-w-[420px] rounded-2xl bg-white shadow-xl">
                {/* Header w/ tabs */}
                <div className="flex items-center justify-between px-4 py-3 border-b">
                    <div className="flex gap-2">
                        <button
                            className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${active === "login"
                                    ? "bg-slate-900 text-white"
                                    : "text-slate-600 hover:bg-slate-100"
                                }`}
                            onClick={() => setActive("login")}
                        >
                            Login
                        </button>
                        <button
                            className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${active === "register"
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

                {/* Body */}
                <div className="p-4">
                    {active === "login" ? (
                        <LoginForm
                            onDone={close}
                            switchToRegister={() => setActive("register")}
                        />
                    ) : (
                        <RegisterForm
                            onDone={close}
                            switchToLogin={() => setActive("login")}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}

function LoginForm({
    onDone,
    switchToRegister,
}: {
    onDone: () => void;
    switchToRegister: () => void;
}) {
    const [email, setEmail] = useState("");
    const [pwd, setPwd] = useState("");

    return (
        <form
            className="space-y-3"
            onSubmit={(e) => {
                e.preventDefault();
                // TODO: call login API
                onDone();
            }}
        >
            <div className="text-lg font-bold">Login</div>
            <input
                type="email"
                required
                placeholder="Email"
                className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-slate-400"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />
            <input
                type="password"
                required
                placeholder="Password"
                className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-slate-400"
                value={pwd}
                onChange={(e) => setPwd(e.target.value)}
            />
            <button
                type="submit"
                className="w-full h-10 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
            >
                Login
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

// in AuthModal.tsx -> RegisterForm (replace the existing RegisterForm)
function RegisterForm({
    onDone,
    switchToLogin,
}: {
    onDone: () => void;
    switchToLogin: () => void;
}) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");   // new
    const [pwd, setPwd] = useState("");
    const [wa, setWa] = useState(true);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Simple IN phone validation (10 digits, starts 6-9)
        const normalized = phone.replace(/\D/g, "");
        if (!/^[6-9]\d{9}$/.test(normalized)) {
            alert("Please enter a valid 10-digit Indian mobile number.");
            return;
        }

        // TODO: swap this for your real register API
        await fetch("/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name,
                email,
                phone: `+91${normalized}`,
                password: pwd,
                whatsappOptIn: wa,
            }),
        });

        onDone();
    };

    return (
        <form className="space-y-3" onSubmit={submit}>
            <div className="text-lg font-bold">Create your account</div>

            <input
                type="text" required placeholder="Full name"
                className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-slate-400"
                value={name} onChange={(e) => setName(e.target.value)}
            />

            <input
                type="email" required placeholder="Email"
                className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-slate-400"
                value={email} onChange={(e) => setEmail(e.target.value)}
            />

            {/* Phone with +91 */}
            <div className="flex">
                <span className="inline-flex items-center justify-center h-10 px-3 rounded-l-xl border border-r-0 border-slate-300 bg-slate-50 text-sm text-slate-700">
                    +91
                </span>
                <input
                    type="tel" inputMode="numeric" required placeholder="10-digit mobile number"
                    className="h-10 w-full rounded-r-xl border border-slate-300 px-3 text-sm outline-none focus:border-slate-400"
                    value={phone} onChange={(e) => setPhone(e.target.value)}
                    maxLength={10}
                />
            </div>

            <input
                type="password" required placeholder="Password"
                className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-slate-400"
                value={pwd} onChange={(e) => setPwd(e.target.value)}
            />

            <label className="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" checked={wa} onChange={(e) => setWa(e.target.checked)} />
                Send me order updates on WhatsApp
            </label>

            <button
                type="submit"
                className="w-full h-10 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-black/90"
            >
                Register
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
