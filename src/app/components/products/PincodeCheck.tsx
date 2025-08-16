"use client";
import { useState } from "react";
import { MapPin } from "lucide-react";

export default function PincodeCheck({
  onCheck,
}: {
  onCheck?: (pin: string) => Promise<{ ok: boolean; etaText?: string }>;
}) {
  const [pin, setPin] = useState("");
  const [status, setStatus] = useState<{ok?:boolean; eta?:string; loading?:boolean}>({});

  async function handle() {
    if (!pin) return;
    setStatus({ loading: true });
    const res = await (onCheck?.(pin) ?? Promise.resolve({ ok: true, etaText: "2–4h today" }));
    setStatus({ ok: res.ok, eta: res.etaText, loading: false });
  }

  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <MapPin className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          inputMode="numeric"
          pattern="[0-9]*"
          placeholder="Enter pincode"
          className="pl-8 pr-2 h-9 w-36 rounded-lg border border-slate-300 text-sm"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D+/g, "").slice(0,6))}
        />
      </div>
      <button
        onClick={handle}
        className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium hover:bg-slate-50"
        disabled={status.loading}
      >
        {status.loading ? "Checking…" : "Check"}
      </button>
      {status.ok != null && (
        <span className={`text-sm ${status.ok ? "text-emerald-700" : "text-rose-700"}`}>
          {status.ok ? `Available — ETA ${status.eta}` : "Not deliverable"}
        </span>
      )}
    </div>
  );
}
