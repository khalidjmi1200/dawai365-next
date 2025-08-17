// src/components/products/RecentlyViewed.tsx
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type RVItem = {
  id: string;
  title: string;
  handle: string;
  image: string;
  price: number | null; // MAJOR
  currency: string;     // e.g. "INR"
};

export default function RecentlyViewed({ excludeId }: { excludeId?: string }) {
  const [items, setItems] = useState<RVItem[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("recently_viewed_v1") || "[]";
      const parsed = JSON.parse(raw) as RVItem[];
      setItems(parsed);
    } catch {
      setItems([]);
    }
  }, []);

  const list = useMemo(() => {
    const filtered = items.filter((i) => i.id && i.id !== excludeId);
    // show up to 12, newest first (already ordered)
    return filtered.slice(0, 12);
  }, [items, excludeId]);

  if (!list.length) return null;

  function clearAll() {
    try {
      localStorage.removeItem("recently_viewed_v1");
    } catch {}
    setItems([]);
  }

  return (
    <section aria-label="Recently viewed" className="relative">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold">Your recently viewed</h2>
        <button
          onClick={clearAll}
          className="text-sm text-slate-600 hover:text-slate-900 underline decoration-dotted"
        >
          Clear
        </button>
      </div>

      <div className="relative">
        {/* subtle edge fades */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-white to-transparent rounded-l-xl" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white to-transparent rounded-r-xl" />

        <div className="no-scrollbar overflow-x-auto" role="list" aria-label="Recently viewed list">
          <div className="flex gap-3 pb-1 snap-x snap-mandatory" style={{ overflowY: "hidden" }}>
            {list.map((item) => (
              <Card key={item.id} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Card({ item }: { item: RVItem }) {
  const href = `/products/${encodeURIComponent(item.handle || item.id)}`;
  const price =
    item.price != null
      ? new Intl.NumberFormat(undefined, { style: "currency", currency: item.currency }).format(item.price)
      : null;

  return (
    <Link
      href={href}
      role="listitem"
      className="
        snap-start shrink-0
        w-[220px] sm:w-[240px] lg:w-[260px]
        rounded-xl border bg-white p-3 shadow-sm hover:shadow-md transition
      "
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-neutral-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image}
          alt={item.title}
          className="h-full w-full object-contain transition"
          loading="lazy"
        />
      </div>
      <div className="mt-2 min-h-[2.5rem]">
        <div className="line-clamp-2 text-sm font-medium text-slate-900">{item.title}</div>
      </div>
      {price && <div className="mt-1 text-[13px] font-semibold">{price}</div>}
    </Link>
  );
}
