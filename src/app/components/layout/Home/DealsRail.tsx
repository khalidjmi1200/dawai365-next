// src/app/components/home/DealsRail.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ProductCard from "@/components/catalog/ProductCard";
import type { MiniProd } from "@/components/catalog/ProductGrid";

type Props = {
  title: string;
  /** How many items to request (default 12) */
  limit?: number;
  /**
   * Optional collection handle. If provided, the API resolves handle -> id.
   * If omitted, the API will use the env var NEXT_PUBLIC_DEALS_COLLECTION_ID.
   */
  handle?: string;
};

export default function DealsRail({ title, limit = 12, handle }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<MiniProd[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let abort = false;
    const controller = new AbortController();

    async function run() {
      try {
        setLoading(true);
        const qs = new URLSearchParams({ limit: String(limit) });
        if (handle) qs.set("handle", handle);
        const res = await fetch(`/api/deals-of-day?${qs.toString()}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        const json = await res.json();
        if (!abort) setItems(Array.isArray(json?.items) ? json.items : []);
      } catch {
        if (!abort) setItems([]);
      } finally {
        if (!abort) setLoading(false);
      }
    }

    run();
    return () => {
      abort = true;
      controller.abort();
    };
  }, [limit, handle]);

  const scroll = (dir: "l" | "r") =>
    ref.current?.scrollBy({ left: dir === "l" ? -360 : 360, behavior: "smooth" });

  return (
    <section className="bg-white">
      <div className="container mx-auto px-4 sm:px-6 py-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <div className="hidden sm:flex gap-2">
            <button
              onClick={() => scroll("l")}
              className="rounded-lg border px-2 py-1 hover:bg-slate-50"
              aria-label="Scroll left"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => scroll("r")}
              className="rounded-lg border px-2 py-1 hover:bg-slate-50"
              aria-label="Scroll right"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={ref}
          className="no-scrollbar -mx-2 flex gap-3 overflow-x-auto scroll-smooth pb-1"
          role="list"
          aria-label={`${title} products`}
        >
          {items.map((p) => (
            <div key={p.id} className="shrink-0 w-56" role="listitem">
              <ProductCard {...p} />
            </div>
          ))}

          {(loading || items.length === 0) &&
            Array.from({ length: limit }).map((_, i) => (
              <div key={`skeleton-${i}`} className="shrink-0 w-56 rounded-2xl border border-slate-200 bg-white p-3">
                <div className="aspect-[4/3] rounded-xl bg-slate-100" />
                <div className="mt-2 h-3 w-5/6 rounded bg-slate-100" />
                <div className="mt-2 h-3 w-1/2 rounded bg-slate-100" />
                <div className="mt-3 h-9 w-full rounded-lg bg-slate-200" />
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}
