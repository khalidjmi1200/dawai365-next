// src/app/components/layout/cart/CartSheet.tsx
"use client";

import Link from "next/link";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { useCart } from "@/contexts/cart-context";

export default function CartSheet({ nonBlocking = false }: { nonBlocking?: boolean }) {
  const {
    items,
    subtotal,
    shipping,
    total,
    format,
    open,
    closeCart,
    updateQty,
    remove,
    busy,
  } = useCart();

  const inc = (id: string, q: number) => updateQty(id, q + 1);
  const dec = (id: string, q: number) => (q <= 1 ? remove(id) : updateQty(id, q - 1));

  if (!open) return null;

  return (
    <div className={`fixed inset-0 z-[70] ${nonBlocking ? "pointer-events-none" : ""}`}>
      {/* Backdrop (omit entirely when nonBlocking) */}
      {!nonBlocking && (
        <div
          className="absolute inset-0 bg-black/40"
          onClick={() => closeCart()}
        />
      )}

      {/* Panel */}
      <aside className="pointer-events-auto absolute right-0 top-0 h-full w-[92%] sm:w-[420px] bg-white shadow-xl grid grid-rows-[auto,1fr,auto]">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h3 className="text-lg font-bold">Your Cart</h3>
          <button aria-label="Close" onClick={() => closeCart()}>
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Items */}
        <div className="overflow-auto p-3 space-y-3">
          {items.length === 0 ? (
            <div className="text-center py-10 text-sm text-slate-600">Your cart is empty.</div>
          ) : (
            items.map((it) => (
              <div key={it.id} className="rounded-xl border border-slate-200 p-3 flex gap-3">
                <div className="h-16 w-16 rounded-lg bg-slate-100 shrink-0 overflow-hidden" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-semibold text-slate-900 truncate">{it.title}</div>
                    <button
                      className="text-slate-500 hover:text-red-600"
                      onClick={() => remove(it.id)}
                      aria-label="Remove"
                      disabled={busy}
                      title="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-1 text-xs text-slate-500">{format(it.unit_price)} each</div>

                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-lg border border-slate-200">
                      <button
                        className="h-8 w-8 grid place-items-center"
                        onClick={() => dec(it.id, it.quantity)}
                        aria-label={it.quantity <= 1 ? "Remove item" : "Decrease quantity"}
                        disabled={busy}
                        title={it.quantity <= 1 ? "Remove item" : "Decrease"}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">{it.quantity}</span>
                      <button
                        className="h-8 w-8 grid place-items-center"
                        onClick={() => inc(it.id, it.quantity)}
                        aria-label="Increase quantity"
                        disabled={busy}
                        title="Increase"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="text-sm font-bold">{format(it.unit_price * it.quantity)}</div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Totals */}
        <div className="border-t p-4 space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600">Subtotal</span>
            <span className="font-semibold">{format(subtotal)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600">Shipping</span>
            <span className="font-semibold">{shipping === 0 ? "Free" : format(shipping)}</span>
          </div>
          <div className="flex items-center justify-between text-base">
            <span className="font-bold">Total</span>
            <span className="font-extrabold">{format(total)}</span>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              className="flex-1 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              onClick={() => closeCart()}
            >
              Continue Shopping
            </button>
            <Link
              href="/checkout"
              className="flex-1 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white text-center hover:bg-emerald-700"
              onClick={() => closeCart()}
            >
              Checkout
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
