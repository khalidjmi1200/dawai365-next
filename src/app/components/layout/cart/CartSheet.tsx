"use client";
import { useEffect } from "react";

import { useMemo, useState, type ReactNode } from "react";
import { X, Trash2, Minus, Plus, ShoppingCart } from "lucide-react";
import Link from "next/link";

type Item = { id: string; name: string; price: number; qty: number; img?: string };
const INR = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const MOCK: Item[] = [
  { id: "p1", name: "Paracetamol 650mg (15 tabs)", price: 79, qty: 1 },
  { id: "p2", name: "Vaporizing Rub 50g", price: 145, qty: 2 },
];

type TriggerRender = (opts: { onClick: () => void; count: number }) => ReactNode;

export default function CartSheet({ trigger }: { trigger?: TriggerRender }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Item[]>(MOCK);

  const count = useMemo(() => items.reduce((n, i) => n + i.qty, 0), [items]);
  const subtotal = useMemo(() => items.reduce((s, i) => s + i.price * i.qty, 0), [items]);
  const shipping = subtotal >= 100 ? 0 : 25;
  const total = subtotal + shipping;

  const inc = (id: string) => setItems(xs => xs.map(x => x.id === id ? { ...x, qty: x.qty + 1 } : x));
  const dec = (id: string) => setItems(xs => xs.map(x => x.id === id ? { ...x, qty: Math.max(1, x.qty - 1) } : x));
  const rm = (id: string) => setItems(xs => xs.filter(x => x.id !== id));

  const openDrawer = () => setOpen(true);

  useEffect(() => {
    const onOpen = () => {
      // whatever you already use to open your Sheet
      setOpen(true);                 // ← or your own openCart()
      document.body.classList.add("cart-open"); // lets MiniCart know Sheet handled it
    };
    window.addEventListener("cart:open", onOpen);
    return () => window.removeEventListener("cart:open", onOpen);
  }, []);


  return (
    <>
      {trigger ? (
        trigger({ onClick: openDrawer, count })
      ) : (
        <button
          aria-label="Open cart"
          onClick={openDrawer}
          className="relative rounded-xl border bg-white p-2 hover:bg-gray-50"
        >
          <ShoppingCart className="h-5 w-5" />
          <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-black px-1 text-[11px] font-semibold text-white">
            {count}
          </span>
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-[70]">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute right-0 top-0 h-full w-[92%] sm:w-[420px] bg-white shadow-xl grid grid-rows-[auto,1fr,auto]">
            {/* Header */}
            <div className="flex items-center justify-between border-b px-4 py-3">
              <h3 className="text-lg font-bold">Your Cart</h3>
              <button aria-label="Close" onClick={() => setOpen(false)}><X className="h-5 w-5" /></button>
            </div>

            {/* Items */}
            <div className="overflow-auto p-3 space-y-3">
              {items.length === 0 ? (
                <div className="text-center py-10 text-sm text-slate-600">Your cart is empty.</div>
              ) : (
                items.map(it => (
                  <div key={it.id} className="rounded-xl border border-slate-200 p-3 flex gap-3">
                    <div className="h-16 w-16 rounded-lg bg-slate-100 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-sm font-semibold text-slate-900 truncate">{it.name}</div>
                        <button className="text-slate-500 hover:text-red-600" onClick={() => rm(it.id)} aria-label="Remove">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mt-1 text-xs text-slate-500">{INR(it.price)} each</div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-slate-200">
                          <button className="h-8 w-8 grid place-items-center" onClick={() => dec(it.id)} aria-label="Decrease"><Minus className="h-4 w-4" /></button>
                          <span className="w-8 text-center text-sm font-semibold">{it.qty}</span>
                          <button className="h-8 w-8 grid place-items-center" onClick={() => inc(it.id)} aria-label="Increase"><Plus className="h-4 w-4" /></button>
                        </div>
                        <div className="text-sm font-bold">{INR(it.qty * it.price)}</div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Totals */}
            <div className="border-t p-4 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Subtotal</span><span className="font-semibold">{INR(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Shipping</span><span className="font-semibold">{shipping === 0 ? "Free" : INR(shipping)}</span>
              </div>
              <div className="flex items-center justify-between text-base">
                <span className="font-bold">Total</span><span className="font-extrabold">{INR(total)}</span>
              </div>

              <div className="flex gap-2 pt-1">
                <Link href="/cart" className="flex-1 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 text-center hover:bg-slate-50" onClick={() => setOpen(false)}>
                  View Cart
                </Link>
                <Link href="/checkout" className="flex-1 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white text-center hover:bg-emerald-700" onClick={() => setOpen(false)}>
                  Checkout
                </Link>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
