// src/app/components/home/CategoryShortcuts.tsx
"use client";

import Link from "next/link";
import { useCategories } from "./../../../../app/contexts/categories-context";

export default function CategoryShortcuts() {
  const { parents } = useCategories();

  const cats = parents.slice(0, 10);

  return (
    <section className="py-6">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">Top Categories</h2>
        <Link href="/products" className="text-sm text-emerald-700 hover:underline">View all</Link>
      </div>

      <div className="-mx-2 flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none]">
        <style>{`.no-scrollbar::-webkit-scrollbar{display:none}`}</style>
        {cats.map((c) => (
          <Link
            key={c.id}
            href={`/category/${c.handle || c.id}`}
            className="shrink-0 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            {c.name}
          </Link>
        ))}
      </div>
    </section>
  );
}
