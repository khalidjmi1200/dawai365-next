// src/checkout/steps/ReviewStep.tsx
"use client";
import { useCart } from "@/contexts/cart-context";

export default function ReviewStep() {
  const { cart, refresh } = useCart();

  async function place() {
    const res = await fetch("/api/cart/place-order", { method: "POST" });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      console.error(txt);
      alert("Failed to place order");
      return;
    }
    const json = await res.json();
    const orderId = json?.order?.id || json?.id;

    // Update UI
    await refresh();

    // (optional) start a fresh cart
    await fetch("/api/cart/reset", { method: "POST" });

    window.location.assign(orderId ? `/orders/${orderId}` : "/orders");
  }

  return (
    <div className="mx-auto max-w-3xl p-4 space-y-3">
      <h2 className="text-xl font-semibold">Review</h2>
      <div className="border rounded p-3">
        <div className="flex justify-between"><span>Subtotal</span><span>{((cart?.subtotal ?? 0) / 100).toFixed(2)}</span></div>
        <div className="flex justify-between"><span>Shipping</span><span>{((cart?.shipping ?? 0) / 100).toFixed(2)}</span></div>
        {typeof cart?.tax === "number" && (
          <div className="flex justify-between"><span>Tax (GST)</span><span>{((cart?.tax ?? 0) / 100).toFixed(2)}</span></div>
        )}
        <div className="flex justify-between font-semibold border-t mt-2 pt-2">
          <span>Total</span><span>{((cart?.total ?? 0) / 100).toFixed(2)}</span>
        </div>
      </div>

      <button className="px-4 py-2 rounded bg-black text-white" onClick={place}>Place Order</button>
    </div>
  );
}
