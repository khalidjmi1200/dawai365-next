// src/app/components/layout/HeaderCartButton.tsx
"use client";

import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import CartSheet from "@/components/layout/cart/CartSheet";
import { useCart } from "@/contexts/cart-context";

export default function HeaderCartButton() {
  const [open, setOpen] = useState(false);
  const { cart, busy } = useCart();          // ← subscribes to context updates
  const count = cart?.count ?? 0;

  return (
    <>
      <button
        type="button"
        aria-label="Open cart"
        onClick={() => setOpen(true)}
        disabled={busy}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border hover:bg-slate-50"
      >
        <ShoppingCart className="h-4 w-4" />
        {count > 0 && (
          <span
            aria-label={`${count} items in cart`}
            className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] rounded-full bg-emerald-600 px-1 text-[11px] font-semibold text-white grid place-items-center leading-none"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </button>

      <CartSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}
