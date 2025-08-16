// src/app/components/layout/cart/CartSheet.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, Trash2, X, Sparkles, BadgePercent } from "lucide-react";
import { useCart } from "@/contexts/cart-context";

// --- simple knobs ---
const FREE_SHIP_THRESHOLD = 100; // in MAJOR (₹)
const XSELL: Array<{
  id: string;
  title: string;
  price: number;
  img: string;
  variantId: string;
}> = [
  {
    id: "xs1",
    title: "Vaporizing Rub 25g",
    price: 65,
    img: "http://localhost:9000/static/sample-vaporub.jpg",
    variantId: "variant_vaporub_25g",
  },
  {
    id: "xs2",
    title: "Digital Thermometer",
    price: 399,
    img: "http://localhost:9000/static/sample-thermo.jpg",
    variantId: "variant_thermo_std",
  },
];

export default function CartSheet({ nonBlocking = false }: { nonBlocking?: boolean }) {
  const {
    items, subtotal, shipping, total, format,
    open, closeCart, updateQty, remove, busy, add
  } = useCart();

  const inc = (id: string, q: number) => updateQty(id, q + 1);
  const dec = (id: string, q: number) => (q <= 1 ? remove(id) : updateQty(id, q - 1));

  if (!open) return null;

  // free shipping progress
  const remaining = Math.max(0, FREE_SHIP_THRESHOLD - subtotal);
  const pct = Math.min(100, Math.round((subtotal / FREE_SHIP_THRESHOLD) * 100));

  return (
    <div className={`fixed inset-0 z-[70] ${nonBlocking ? "pointer-events-none" : ""}`}>
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-black/40 ${nonBlocking ? "pointer-events-none" : ""}`}
        onClick={nonBlocking ? undefined : closeCart}
      />
      {/* Panel */}
      <aside className="pointer-events-auto absolute right-0 top-0 h-full w-[92%] sm:w-[420px] bg-white shadow-xl grid grid-rows-[auto,auto,1fr,auto]">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-sm text-neutral-500">{items.length} item{items.length !== 1 ? "s" : ""}</span>
          </div>
          <button aria-label="Close" onClick={closeCart}><X className="h-5 w-5" /></button>
        </div>

        {/* Promo strip */}
        <div className="px-4 pt-3">
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2">
            <BadgePercent className="h-4 w-4" />
            <div className="text-xs">
              <strong>FIRST20</strong> — 20% off on your first order (up to ₹100). Apply at checkout.
            </div>
          </div>

          {/* Free shipping progress */}
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs text-neutral-600">
              {remaining > 0 ? (
                <>
                  <span>Spend {format(remaining)} more for free shipping.</span>
                  <span>{pct}%</span>
                </>
              ) : (
                <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                  <Sparkles className="h-4 w-4" /> You’ve unlocked free shipping!
                </span>
              )}
            </div>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-neutral-200">
              <div
                className="h-full bg-emerald-600 transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="overflow-auto p-3 space-y-3">
          {items.length === 0 ? (
            <div className="text-center py-10 text-sm text-slate-600">
              Your cart is empty.
            </div>
          ) : (
            items.map(it => (
              <div key={it.id} className="rounded-xl border border-slate-200 p-3 flex gap-3">
                <div className="h-16 w-16 rounded-lg bg-slate-100 shrink-0 overflow-hidden">
                  {/* show thumbnail if present */}
                  {it.thumbnail ? (
                    <Image
                      src={it.thumbnail}
                      alt={it.title}
                      width={64}
                      height={64}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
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

          {/* Cross-sell */}
          {items.length > 0 && (
            <div className="mt-2">
              <h4 className="mb-2 text-sm font-semibold text-neutral-700">You may also like</h4>
              <div className="grid grid-cols-2 gap-3">
                {XSELL.map(xs => (
                  <div key={xs.id} className="rounded-xl border border-slate-200 p-2">
                    <div className="relative h-20 w-full overflow-hidden rounded-lg bg-slate-50">
                      <Image
                        src={xs.img}
                        alt={xs.title}
                        fill
                        sizes="160px"
                        className="object-cover"
                      />
                    </div>
                    <div className="mt-2 truncate text-xs font-medium">{xs.title}</div>
                    <div className="text-xs text-neutral-600">{format(xs.price)}</div>
                    <button
                      className="mt-2 w-full rounded-lg border px-2 py-1 text-xs font-semibold hover:bg-slate-50 disabled:opacity-60"
                      onClick={() => add(xs.variantId, 1)}
                      disabled={busy}
                    >
                      {busy ? "Adding…" : "Add"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Totals + trust */}
        <div className="border-t p-4 space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600">Subtotal</span><span className="font-semibold">{format(subtotal)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600">Shipping</span>
            <span className="font-semibold">{shipping === 0 ? "Free" : format(shipping)}</span>
          </div>
          <div className="flex items-center justify-between text-base">
            <span className="font-bold">Total</span><span className="font-extrabold">{format(total)}</span>
          </div>

          {/* Trust badges */}
          <div className="mt-2 grid grid-cols-3 gap-2 text-[11px] text-center text-neutral-600">
            <div className="rounded-lg border p-2">DHA Approved</div>
            <div className="rounded-lg border p-2">Fast Delivery</div>
            <div className="rounded-lg border p-2">Secure Payments</div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              className="flex-1 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              onClick={closeCart}
            >
              Continue Shopping
            </button>
            <Link
              href="/checkout"
              className="flex-1 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white text-center hover:bg-emerald-700"
              onClick={closeCart}
            >
              Checkout
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
