"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/contexts/cart-context";

export default function CartPage() {
  const { items, subtotal, shipping, total, format, updateQty, remove, busy } = useCart();

  const empty = items.length === 0;

  return (
    <div className="container mx-auto px-4 sm:px-6 py-6">
      <h1 className="text-xl md:text-2xl font-bold mb-4">Your Cart</h1>

      {empty ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-slate-600">Your cart is empty.</p>
          <Link href="/products" className="mt-4 inline-flex rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
            Continue shopping
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr,360px]">
          {/* Items */}
          <div className="space-y-3">
            {items.map((it) => (
              <div key={it.id} className="rounded-2xl border border-slate-200 bg-white p-3 md:p-4 flex gap-3">
                <div className="h-20 w-20 rounded-lg bg-slate-100 shrink-0 overflow-hidden">
                  {it.thumbnail ? <img src={it.thumbnail} alt="" className="h-full w-full object-cover" /> : null}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm md:text-base font-semibold text-slate-900">{it.title}</div>
                    <button className="text-slate-500 hover:text-red-600" onClick={() => remove(it.id)} aria-label="Remove" disabled={busy}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-1 text-xs text-slate-500">{format(it.unit_price)} each</div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex items-center rounded-lg border border-slate-200">
                      <button className="h-8 w-8 grid place-items-center" onClick={() => updateQty(it.id, Math.max(1, it.quantity - 1))} aria-label="Decrease" disabled={busy}>
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-10 text-center text-sm font-semibold">{it.quantity}</span>
                      <button className="h-8 w-8 grid place-items-center" onClick={() => updateQty(it.id, it.quantity + 1)} aria-label="Increase" disabled={busy}>
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="text-sm md:text-base font-bold">{format(it.unit_price * it.quantity)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <aside className="rounded-2xl border border-slate-200 bg-white p-4 h-max sticky top-20">
            <h2 className="text-base font-bold mb-3">Order Summary</h2>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Subtotal</span>
                <span className="font-semibold">{format(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Shipping</span>
                <span className="font-semibold">{shipping ? format(shipping) : "Free"}</span>
              </div>
              <div className="flex justify-between text-base pt-1">
                <span className="font-bold">Total</span>
                <span className="font-extrabold">{format(total)}</span>
              </div>
            </div>

            <div className="mt-4 grid gap-2">
              <Link href="/checkout" className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white text-center hover:bg-emerald-700">
                Proceed to Checkout
              </Link>
              <Link href="/products" className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 text-center hover:bg-slate-50">
                Continue Shopping
              </Link>
            </div>

            {/* Promo code placeholder */}
            <form className="mt-4 flex gap-2" onSubmit={(e) => e.preventDefault()}>
              <input type="text" placeholder="Have a coupon?" className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-slate-400" />
              <button type="button" className="h-10 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-black/90">
                Apply
              </button>
            </form>
          </aside>
        </div>
      )}
    </div>
  );
}
