"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/contexts/cart-context";

type Option = { id: string; label: string };

async function fetchJSON<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const res = await fetch(input, init);
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<T>;
}

export default function PaymentMethodStep() {
  const [options, setOptions] = useState<Option[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const { refresh } = useCart();

  useEffect(() => {
    let live = true;
    (async () => {
      setLoading(true);
      try {
        const payload = await fetchJSON<{ mode: "cart" | "collection"; options: Option[] }>("/api/cart/payment-options");
        const opts = Array.isArray(payload?.options) ? payload.options : [];
        if (!live) return;
        setOptions(opts);
        if (opts.length === 1) setSelected(opts[0].id);
      } catch (e) {
        console.error("[PaymentMethodStep] load options failed:", e);
        if (live) setOptions([]);
      } finally {
        if (live) setLoading(false);
      }
    })();
    return () => { live = false; };
  }, []);

  const onContinue = async () => {
    if (!selected) return;
    setBusy(true);
    try {
      // Initialize sessions for chosen provider (works in v1 & v2)
      await fetchJSON("/api/cart/payment-sessions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ provider_id: selected }),
      });
      // Select for v1 (v2 route is a no-op and returns 200)
      await fetchJSON("/api/cart/payment-session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ provider_id: selected }),
      });
      await refresh();
      router.push("/checkout?step=review");
    } catch (e: any) {
      console.error("[PaymentMethodStep] init/select failed:", e);
      alert(e?.message || "Could not initialize payment");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="p-4 text-sm">Loading payment methods…</div>;
  if (!options.length) {
    return (
      <div className="p-4 text-sm text-slate-600">
        No payment methods available. Install/configure a payment provider in Medusa (e.g., Stripe) or set <code>NEXT_PUBLIC_PAYMENT_CHOICES</code>.
      </div>
    );
  }

  return (
    <div className="p-4">
      <ul className="space-y-3">
        {options.map((o) => (
          <li key={o.id} className="flex items-center gap-3 rounded-xl border p-3">
            <input
              type="radio"
              name="pay_opt"
              className="h-4 w-4 accent-emerald-600"
              checked={selected === o.id}
              onChange={() => setSelected(o.id)}
            />
            <div className="flex-1">
              <div className="text-sm font-semibold">{o.label}</div>
              <div className="text-xs text-slate-500">{o.id}</div>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex justify-end">
        <button
          onClick={onContinue}
          disabled={!selected || busy}
          className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
