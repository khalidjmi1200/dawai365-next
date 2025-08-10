"use client";
import Link from "next/link";
import { useStoreSettings } from "./../../hooks/use-store-settings";
import { useState } from "react";
import { ShoppingCart, Menu, Search, User, ChevronDown } from "lucide-react";
import { useCategories } from "./../../../app/contexts/categories-context";

export default function Header() {
  const { data } = useStoreSettings();
  const { parents } = useCategories(); // ← shared, no extra API call
  const [q, setQ] = useState("");

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-white/90 backdrop-blur">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex h-16 items-center gap-3">
          <button className="md:hidden" aria-label="Open menu"><Menu className="h-6 w-6" /></button>
          <Link href="/" className="text-lg font-bold tracking-tight">
            {data?.storeName ?? "Dawai365"}
          </Link>

          {/* Categories (desktop) */}
          <nav className="hidden md:flex items-center gap-4">
            {parents.slice(0, 8).map((c) => (
              <div key={c.id} className="group relative">
                <Link href={`/category/${c.handle || c.id}`} className="text-sm text-gray-700 hover:text-black inline-flex items-center gap-1">
                  {c.name}
                  {(c.category_children?.length ?? 0) > 0 && <ChevronDown className="h-3.5 w-3.5" />}
                </Link>
                {/* level-2 popup */}
                {(c.category_children?.length ?? 0) > 0 && (
                  <div className="invisible group-hover:visible absolute left-0 top-full mt-2 min-w-[220px] rounded-xl border bg-white p-3 shadow-lg">
                    <ul className="space-y-1">
                      {c.category_children!.slice(0, 12).map((s) => (
                        <li key={s.id}>
                          <Link href={`/category/${s.handle || s.id}`} className="block rounded px-2 py-1 text-sm text-gray-700 hover:bg-gray-50">
                            {s.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* Search */}
          <form action="/search" className="relative hidden flex-1 items-center md:flex">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-gray-400" />
            <input
              name="q" value={q} onChange={(e) => setQ(e.target.value)}
              placeholder="Search for medicines and health products…"
              className="h-10 w-full rounded-xl border border-gray-300 pl-9 pr-3 text-sm outline-none transition focus:border-gray-400"
            />
          </form>

          {/* Account / Orders */}
          <div className="hidden items-center gap-5 md:flex">
            <Link href="/orders" className="text-sm hover:underline">Orders</Link>
            <Link href="/auth/login" className="inline-flex items-center gap-1 text-sm">
              <User className="h-4 w-4" /><span>Login</span>
            </Link>
          </div>

          {/* Cart */}
          <button className="relative rounded-xl border bg-white p-2 hover:bg-gray-50" aria-label="Open cart">
            <ShoppingCart className="h-5 w-5" />
            <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-black px-1 text-[11px] font-semibold text-white">0</span>
          </button>
        </div>

        {/* Mobile search remains… */}
        <div className="pb-3 md:hidden">
          <form action="/search" className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input name="q" placeholder="Search products…" className="h-10 w-full rounded-xl border border-gray-300 pl-9 pr-3 text-sm outline-none transition focus:border-gray-400" />
          </form>
        </div>
      </div>
    </header>
  );
}
