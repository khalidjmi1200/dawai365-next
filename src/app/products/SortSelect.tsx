// src/app/products/SortSelect.tsx
"use client";

import { useRouter, useSearchParams } from "next/navigation";

export default function SortSelect({ initialValue }: { initialValue: string }) {
  const router = useRouter();
  const params = useSearchParams();

  const onChange = (value: string) => {
    const sp = new URLSearchParams(params.toString());
    if (value === "featured") sp.delete("sort");
    else sp.set("sort", value);
    router.replace(`/products${sp.toString() ? `?${sp.toString()}` : ""}`);
  };

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-slate-600">Sort</span>
      <select
        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
        value={initialValue}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Sort products"
      >
        <option value="featured">Featured</option>
        <option value="newest">Newest</option>
        <option value="price-asc">Price: Low → High</option>
        <option value="price-desc">Price: High → Low</option>
      </select>
    </label>
  );
}
