// src/app/(whatever)/checkout/steps/ShippingOptionsStep.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/contexts/cart-context";

type Option = {
  id: string;
  name: string;
  amount: number | null; // minor units
  price_type?: string;
  provider_id?: string;
};

async function fetchJSON<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const res = await fetch(input, init);
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<T>;
}

export default function ShippingOptionsStep() {
  const [options, setOptions] = useState<Option[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const { refresh, format } = useCart();

  useEffect(() => {
    let live = true;
    (async () => {
      setLoading(true);
      try {
        const payload = await fetchJSON<any>("/api/cart/shipping-options");
        const arr: Option[] = Array.isArray(payload?.options)
          ? payload.options
          : Array.isArray(payload?.shipping_options)
            ? payload.shipping_options.map((o: any) => ({
                id: o.id,
                name: o.name,
                amount:
                  typeof o.amount === "number"
                    ? o.amount
                    : o?.calculated_price?.calculated_amount ?? null,
                price_type: o.price_type,
                provider_id: o.provider_id,
              }))
            : [];
        if (live) setOptions(arr);
      } catch (e) {
        console.error("[ShippingOptionsStep] fetch failed:", e);
        if (live) setOptions([]);
      } finally {
        if (live) setLoading(false);
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  const onContinue = async () => {
    if (!selected) return;
    setBusy(true);
    try {
      // 1) attach shipping method
      await fetchJSON("/api/cart/shipping-method", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ option_id: selected }),
      });

      // 2) init payments (this handles both v1 and v2)
      await fetchJSON("/api/cart/payment-sessions", { method: "POST" });

      // 3) (v1) select provider; (v2) this is a no-op and returns 200
      await fetchJSON("/api/cart/payment-session", { method: "POST" });

      await refresh();
      router.push("/checkout?step=review");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="p-4 text-sm">Loading shipping options…</div>;
  if (!options.length) {
    return (
      <div className="p-4 text-sm text-slate-600">
        No shipping options available for this address.
        <div className="mt-2 text-xs">
          Tip: ensure the cart region matches the address country and that Medusa has shipping options configured.
        </div>
        <div className="mt-2 text-[11px] text-slate-400">
          Check server logs for <code>[api/cart/shipping-options]</code>.
        </div>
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
              name="shipping_opt"
              className="h-4 w-4 accent-emerald-600"
              checked={selected === o.id}
              onChange={() => setSelected(o.id)}
            />
            <div className="flex-1">
              <div className="text-sm font-semibold">{o.name}</div>
              <div className="text-xs text-slate-500">
                {o.price_type === "calculated" ? "Calculated" : "Flat"} rate
              </div>
            </div>
            <div className="text-sm font-bold">
              {o.amount != null ? format(o.amount) : "N/A"}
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
