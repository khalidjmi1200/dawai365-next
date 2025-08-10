"use client";
import Link from "next/link";
import { useStoreSettings } from "../../hooks/use-store-settings";
import { useState } from "react";
import { ShoppingCart, Menu, Search, User } from "lucide-react";

export default function Header() {
  const { data } = useStoreSettings();
  const [q, setQ] = useState("");

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-white/90 backdrop-blur">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex h-16 items-center gap-3">
          {/* Mobile menu trigger (mega menu comes in Step 2) */}
          <button className="md:hidden" aria-label="Open menu">
            <Menu className="h-6 w-6" />
          </button>

          <Link href="/" className="text-lg font-bold tracking-tight">
            {data?.storeName ?? "Dawai365"}
          </Link>

          {/* Search (desktop) */}
          <form action="/search" className="relative hidden flex-1 items-center md:flex">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-gray-400" />
            <input
              name="q"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search for medicines and health products…"
              className="h-10 w-full rounded-xl border border-gray-300 pl-9 pr-3 text-sm outline-none transition focus:border-gray-400"
            />
          </form>

          {/* Account / Orders */}
          <div className="hidden items-center gap-5 md:flex">
            <Link href="/orders" className="text-sm hover:underline">Orders</Link>
            <Link href="/auth/login" className="inline-flex items-center gap-1 text-sm">
              <User className="h-4 w-4" />
              <span>Login</span>
            </Link>
          </div>

          {/* Cart */}
          <button className="relative rounded-xl border bg-white p-2 hover:bg-gray-50" aria-label="Open cart">
            <ShoppingCart className="h-5 w-5" />
            <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-black px-1 text-[11px] font-semibold text-white">0</span>
          </button>
        </div>

        {/* Mobile search */}
        <div className="pb-3 md:hidden">
          <form action="/search" className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              name="q"
              placeholder="Search products…"
              className="h-10 w-full rounded-xl border border-gray-300 pl-9 pr-3 text-sm outline-none transition focus:border-gray-400"
            />
          </form>
        </div>
      </div>
    </header>
  );
}