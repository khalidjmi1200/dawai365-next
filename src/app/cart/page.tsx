"use client";
import { useCart } from "@/contexts/cart-context";
import { useState } from "react";

function formatMinor(n: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(n);
  } catch {
    return (n).toFixed(2);
  }
}

export default function CartPage() {
  const { cart, busy, updateQty, remove, applyCoupon, removeCoupon } = useCart();
  const [code, setCode] = useState("");

  return (
    <div className="mx-auto max-w-5xl p-4">
      <h1 className="text-2xl font-semibold mb-4">Your Cart</h1>

      {!cart || cart.items.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-4">
            {cart.items.map((it) => (
              <div key={it.id} className="flex items-center justify-between border rounded p-3">
                <div className="flex items-center gap-3">
                  {it.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={it.thumbnail} alt="thumb" className="w-14 h-14 object-cover rounded" />
                  ) : null}
                  <div>
                    <div className="font-medium">{it.title}</div>
                    <div className="text-sm opacity-70">{formatMinor(it.unit_price, cart.currency)}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    className="px-2 py-1 border rounded"
                    disabled={busy}
                    onClick={() => updateQty(it.id, Math.max(0, it.quantity - 1))}
                  >
                    −
                  </button>
                  <span className="w-8 text-center">{it.quantity}</span>
                  <button
                    className="px-2 py-1 border rounded"
                    disabled={busy}
                    onClick={() => updateQty(it.id, it.quantity + 1)}
                  >
                    +
                  </button>
                  <button className="ml-3 text-red-600" disabled={busy} onClick={() => remove(it.id)}>
                    Remove
                  </button>
                </div>
              </div>
            ))}

            <form
              className="flex gap-2"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!code.trim()) return;
                await applyCoupon(code.trim());
                setCode("");
              }}
            >
              <input
                className="border rounded px-3 py-2 flex-1"
                placeholder="Coupon code"
                name="coupon"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
              <button className="px-4 py-2 border rounded" disabled={busy} type="submit">
                Apply
              </button>
              <button
                className="px-4 py-2 border rounded"
                type="button"
                disabled={busy}
                onClick={() => removeCoupon()}
              >
                Remove
              </button>
            </form>
          </div>

          <aside className="border rounded p-4 space-y-2">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatMinor(cart.subtotal, cart.currency)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span>{formatMinor(cart.shipping, cart.currency)}</span></div>
            {typeof cart.tax === "number" && (
              <div className="flex justify-between text-sm opacity-80"><span>Tax (GST)</span><span>{formatMinor(cart.tax, cart.currency)}</span></div>
            )}
            <div className="flex justify-between font-semibold border-t pt-2"><span>Total</span><span>{formatMinor(cart.total, cart.currency)}</span></div>
            <a
              href="/checkout"
              className={`block text-center mt-3 px-4 py-2 rounded bg-black text-white ${busy ? "opacity-70" : ""}`}
              aria-disabled={busy}
            >
              Proceed to Checkout
            </a>
          </aside>
        </div>
      )}
    </div>
  );
}