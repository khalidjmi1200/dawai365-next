"use client";

import { useMemo, useState } from "react";
import ProductGrid, { MiniProd } from "@/components/catalog/ProductGrid";

type Props = {
  items: MiniProd[];
};

export default function CategoryClient({ items }: Props) {
  // --- Local filter state ---
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"featured" | "price-asc" | "price-desc">("featured");
  const [priceMin, setPriceMin] = useState<number | null>(null);
  const [priceMax, setPriceMax] = useState<number | null>(null);

  // All prices in cents; compute INR boundaries for UI (whole rupees)
  const { minBoundRs, maxBoundRs } = useMemo(() => {
    const prices = items.map((i) => i.price).filter((p): p is number => typeof p === "number");
    if (!prices.length) return { minBoundRs: 0, maxBoundRs: 0 };
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    return { minBoundRs: Math.floor(min / 100), maxBoundRs: Math.ceil(max / 100) };
  }, [items]);

  // --- Derived results ---
  const filtered = useMemo(() => {
    let res = items;

    // Search within category (title + subtitle)
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      res = res.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          (p.subtitle || "").toLowerCase().includes(q)
      );
    }

    // Price range (if set)
    if (priceMin != null) {
      res = res.filter((p) => p.price == null || p.price / 100 >= priceMin);
    }
    if (priceMax != null) {
      res = res.filter((p) => p.price == null || p.price / 100 <= priceMax);
    }

    // Sort
    if (sort === "price-asc") {
      res = [...res].sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    } else if (sort === "price-desc") {
      res = [...res].sort((a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity));
    } // "featured": keep server order

    return res;
  }, [items, query, priceMin, priceMax, sort]);

  // --- Helpers ---
  const clearFilters = () => {
    setQuery("");
    setSort("featured");
    setPriceMin(null);
    setPriceMax(null);
  };

  return (
    <div className="p-4 sm:p-0">
      {/* Controls row */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-slate-50 p-3 sm:px-4">
        {/* Search */}
        <div className="flex min-w-[220px] flex-1 items-center gap-2">
          <div className="relative w-full max-w-[360px]">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search in this category…"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-400"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 text-sm"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Price range */}
        <div className="flex items-center gap-3">
          <div className="hidden text-xs text-slate-500 sm:block">Price</div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs">₹</span>
              <input
                type="number"
                min={0}
                value={priceMin ?? ""}
                placeholder={minBoundRs ? String(minBoundRs) : "Min"}
                className="w-20 rounded-lg border border-slate-300 bg-white pl-5 pr-2 py-1.5 text-sm outline-none focus:border-emerald-400"
                onChange={(e) => setPriceMin(e.target.value ? Number(e.target.value) : null)}
              />
            </div>
            <span className="text-slate-400 text-xs">—</span>
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs">₹</span>
              <input
                type="number"
                min={0}
                value={priceMax ?? ""}
                placeholder={maxBoundRs ? String(maxBoundRs) : "Max"}
                className="w-20 rounded-lg border border-slate-300 bg-white pl-5 pr-2 py-1.5 text-sm outline-none focus:border-emerald-400"
                onChange={(e) => setPriceMax(e.target.value ? Number(e.target.value) : null)}
              />
            </div>
          </div>
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="sort">Sort</label>
          <select
            id="sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as any)}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-emerald-400"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="price-desc">Price: High → Low</option>
          </select>

          <button
            type="button"
            onClick={clearFilters}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm hover:bg-slate-100"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Active filters summary */}
      {(query || priceMin != null || priceMax != null || sort !== "featured") && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {query ? (
            <button
              onClick={() => setQuery("")}
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs"
            >
              “{query}” <span className="text-slate-500">✕</span>
            </button>
          ) : null}
          {priceMin != null ? (
            <button
              onClick={() => setPriceMin(null)}
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs"
            >
              Min ₹{priceMin} <span className="text-slate-500">✕</span>
            </button>
          ) : null}
          {priceMax != null ? (
            <button
              onClick={() => setPriceMax(null)}
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs"
            >
              Max ₹{priceMax} <span className="text-slate-500">✕</span>
            </button>
          ) : null}
          {sort !== "featured" ? (
            <button
              onClick={() => setSort("featured")}
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs"
            >
              {sort === "price-asc" ? "Price: Low → High" : "Price: High → Low"}
              <span className="text-slate-500">✕</span>
            </button>
          ) : null}
        </div>
      )}

      {/* Result count */}
      <div className="mt-3 text-sm text-slate-600">
        Showing <span className="font-medium text-slate-900">{filtered.length}</span>{" "}
        item{filtered.length === 1 ? "" : "s"}
      </div>

      {/* Grid */}
      <div className="mt-3">
        <ProductGrid items={filtered} loading={false} />
      </div>
    </div>
  );
}
