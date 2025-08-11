"use client";

import { useState } from "react";
import { ShoppingCart } from "lucide-react";

export default function CartDrawer() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        aria-label="Open cart"
        className="relative rounded-xl border bg-white p-2 hover:bg-gray-50"
        onClick={() => setOpen(true)}
      >
        <ShoppingCart className="h-5 w-5" />
        <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-black px-1 text-[11px] font-semibold text-white">
          0
        </span>
      </button>

      {/* Drawer placeholder */}
      {open && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute right-0 top-0 h-full w-[90%] sm:w-[420px] bg-white shadow-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold">Your Cart</h3>
              <button className="text-sm underline" onClick={() => setOpen(false)}>Close</button>
            </div>
            <p className="text-sm text-gray-600">Cart drawer placeholder</p>
          </aside>
        </div>
      )}
    </>
  );
}
