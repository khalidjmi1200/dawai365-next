"use client";
import { useCart } from "@/contexts/cart-context";

function formatMinor(n: number, currency = "INR") {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format((n || 0) / 100);
  } catch {
    return ((n || 0) / 100).toFixed(2);
  }
}

export default function ReviewStep() {
  const { cart, refresh } = useCart();
  const currency = (cart?.currency || "INR").toUpperCase();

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

    // You can append ?auto=1&delay=8 if you implemented the auto-redirect banner
    window.location.assign(orderId ? `/orders/${orderId}` : "/orders");
  }

  return (
    <div className="mx-auto max-w-3xl p-4 space-y-3">
      <h2 className="text-xl font-semibold">Review</h2>

      <div className="border rounded p-3 space-y-1">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatMinor(cart?.subtotal ?? 0, currency)}</span>
        </div>
        <div className="flex justify-between">
          <span>Shipping</span>
          <span>{(cart?.shipping ?? 0) === 0 ? "Free" : formatMinor(cart?.shipping ?? 0, currency)}</span>
        </div>
        {typeof cart?.tax === "number" && (
          <div className="flex justify-between">
            <span>Tax (GST)</span>
            <span>{formatMinor(cart?.tax ?? 0, currency)}</span>
          </div>
        )}
        {typeof cart?.discount === "number" && (cart?.discount ?? 0) > 0 && (
          <div className="flex justify-between">
            <span>Discount</span>
            <span>-{formatMinor(cart?.discount ?? 0, currency)}</span>
          </div>
        )}
        <div className="flex justify-between font-semibold border-t mt-2 pt-2">
          <span>Total</span>
          <span>{formatMinor(cart?.total ?? 0, currency)}</span>
        </div>
      </div>

      <button className="px-4 py-2 rounded bg-black text-white" onClick={place}>
        Place Order
      </button>
    </div>
  );
}
