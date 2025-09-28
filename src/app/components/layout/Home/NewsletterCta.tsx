"use client";

import { useState } from "react";

export default function NewsletterCta() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus("loading");
    try {
      const formData = new FormData();
      formData.append("email", email);
      
      const res = await fetch("/api/newsletter", {
        method: "POST",
        body: formData,
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setStatus("success");
        setMessage("Thanks for subscribing!");
        setEmail("");
      } else {
        setStatus("error");
        setMessage(data.error || "Something went wrong");
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }

    setTimeout(() => {
      setStatus("idle");
      setMessage("");
    }, 3000);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="grid gap-4 md:grid-cols-[1fr,auto] md:items-center">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Stay in the loop</h3>
          <p className="text-sm text-slate-600">Get deals, health tips, and new arrivals.</p>
        </div>
        <form className="flex w-full md:w-[460px]" onSubmit={handleSubmit}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="Your email address"
            disabled={status === "loading"}
            className="h-10 w-full rounded-l-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-slate-400 disabled:bg-slate-50"
          />
          <button
            type="submit"
            disabled={status === "loading" || !email}
            className="h-10 rounded-r-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700 disabled:bg-slate-400"
          >
            {status === "loading" ? "..." : "Subscribe"}
          </button>
        </form>
      </div>
      {message && (
        <div className={`mt-2 text-sm ${
          status === "success" ? "text-emerald-600" : "text-red-600"
        }`}>
          {message}
        </div>
      )}
    </section>
  );
}
