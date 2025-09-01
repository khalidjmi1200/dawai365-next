// src/app/checkout/steps/ReviewStep.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/contexts/cart-context";

type LineItem = { id: string; title: string; quantity: number; total: number };
type CartDTO = {
  id: string;
  currency_code: string;
  subtotal?: number;
  shipping_total?: number;
  tax_total?: number;
  discount_total?: number;
  total?: number;
  items?: LineItem[];
};

async function fetchJSON<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const res = await fetch(input, init);
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<T>;
}

export default function ReviewStep() {
  const [cart, setCart] = useState<CartDTO | null>(null);
  const [placing, setPlacing] = useState(false);
  const router = useRouter();
  const { format, refresh } = useCart();

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const j = await fetchJSON<any>("/api/cart/get");
        const c: CartDTO = j?.cart ?? j;
        if (live) setCart(c || null);
      } catch (e) {
        console.error("[ReviewStep] load cart failed:", e);
        if (live) setCart(null);
      }
    })();
    return () => { live = false; };
  }, []);

  const placeOrder = async () => {
    setPlacing(true);
    try {
      const r = await fetchJSON<any>("/api/cart/place-order", { method: "POST" });
      const order = r?.order ?? r?.data ?? r;
      const orderId = order?.id || r?.id || r?.order_id || r?.cart?.order_id || null;

      await refresh();
      if (orderId) {
        router.push(`/order/${orderId}`); // adjust to your routes if different
      } else {
        router.push("/order-confirmation");
      }
    } catch (e: any) {
      console.error("[ReviewStep] place order failed:", e);
      alert(`Place order failed:\n${e?.message || e}`);
    } finally {
      setPlacing(false);
    }
  };

  if (!cart) return <div className="p-4 text-sm text-slate-600">Loading order summary…</div>;

  const rows: [string, number][] = [
    ["Subtotal", cart.subtotal ?? 0],
    ...(cart.discount_total ? [["Discounts", -Math.abs(cart.discount_total)]] : []),
    ...(cart.shipping_total ? [["Shipping", cart.shipping_total]] : []),
    ...(cart.tax_total ? [["Tax", cart.tax_total]] : []),
  ];

  return (
    <div className="p-4 space-y-4">
      <div className="text-sm font-semibold">Items</div>
      <ul className="space-y-2">
        {(cart.items || []).map((it) => (
          <li key={it.id} className="flex justify-between text-sm">
            <div className="truncate">
              {it.title} <span className="text-slate-500">× {it.quantity}</span>
            </div>
            <div className="font-medium">{format(it.total)}</div>
          </li>
        ))}
      </ul>

      <div className="h-px bg-slate-200" />

      <div className="space-y-1 text-sm">
        {rows.map(([label, amount]) => (
          <div key={label} className="flex justify-between">
            <div className="text-slate-600">{label}</div>
            <div className="font-medium">{format(amount)}</div>
          </div>
        ))}
        <div className="flex justify-between pt-2 text-sm">
          <div className="font-semibold">Total</div>
          <div className="font-bold">{format(cart.total ?? 0)}</div>
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          onClick={placeOrder}
          disabled={placing}
          className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {placing ? "Placing…" : "Place Order"}
        </button>
      </div>
    </div>
  );
}
