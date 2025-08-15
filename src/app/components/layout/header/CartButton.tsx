"use client";

import { ShoppingCart } from "lucide-react";
import { useCart } from "@/contexts/cart-context";

export default function CartButton() {
  const { count, setOpen } = useCart();
  return (
    <button
      aria-label="Open cart"
      onClick={() => setOpen(true)}
      className="relative rounded-xl border bg-white p-2 hover:bg-gray-50"
    >
      <ShoppingCart className="h-5 w-5" />
      <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-black px-1 text-[11px] font-semibold text-white">
        {count}
      </span>
    </button>
  );
}
