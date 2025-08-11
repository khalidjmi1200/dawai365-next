"use client";

import { useMemo, useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import Link from "next/link";

type Item = {
  id: string;
  name: string;
  price: number;
  qty: number;
};

const INR = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const MOCK: Item[] = [
  { id: "p1", name: "Paracetamol 650mg (15 tabs)", price: 79, qty: 1 },
  { id: "p2", name: "Vaporizing Rub 50g", price: 145, qty: 2 },
  { id: "p3", name: "Digital Thermometer", price: 399, qty: 1 },
];

export default function CartPage() {
  const [items, setItems] = useState<Item[]>(MOCK);
  const subtotal = useMemo(
    () => items.reduce((s, i) => s + i.price * i.qty, 0),
    [items]
  );
  const shipping = subtotal >= 100 ? 0 : 25;
  const total = subtotal + shipping;

  const inc = (id: string) =>
    setItems((xs) => xs.map((x) => (x.id === id ? { ...x, qty: x.qty + 1 } : x)));
  const dec = (id: string) =>
    setItems((xs) =>
      xs.map((x) => (x.id === id ? { ...x, qty: Math.max(1, x.qty - 1) } : x))
    );
  const rm = (id: string) => setItems((xs) => xs.filter((x) => x.id !== id));

  return (
    <div className="container mx-auto px-4 sm:px-6 py-6">
      <h1 className="text-xl md:text-2xl font-bold mb-4">Your Cart</h1>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-slate-600">Your cart is empty.</p>
          <Link
            href="/products"
            className="mt-4 inline-flex rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Continue shopping
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr,360px]">
          {/* Items */}
          <div className="space-y-3">
            {items.map((it) => (
              <div key={it.id} className="rounded-2xl border border-slate-200 bg-white p-3 md:p-4 flex gap-3">
                <div className="h-20 w-20 rounded-lg bg-slate-100 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm md:text-base font-semibold text-slate-900">
                      {it.name}
                    </div>
                    <button className="text-slate-500 hover:text-red-600" onClick={() => rm(it.id)} aria-label="Remove">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-1 text-xs text-slate-500">{INR(it.price)} each</div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex items-center rounded-lg border border-slate-200">
                      <button className="h-8 w-8 grid place-items-center" onClick={() => dec(it.id)} aria-label="Decrease">
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-10 text-center text-sm font-semibold">{it.qty}</span>
                      <button className="h-8 w-8 grid place-items-center" onClick={() => inc(it.id)} aria-label="Increase">
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="text-sm md:text-base font-bold">{INR(it.qty * it.price)}</div>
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
                <span className="font-semibold">{INR(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Shipping</span>
                <span className="font-semibold">{shipping === 0 ? "Free" : INR(shipping)}</span>
              </div>
              <div className="flex justify-between text-base pt-1">
                <span className="font-bold">Total</span>
                <span className="font-extrabold">{INR(total)}</span>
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
            <form className="mt-4 flex gap-2">
              <input
                type="text"
                placeholder="Have a coupon?"
                className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-slate-400"
              />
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
