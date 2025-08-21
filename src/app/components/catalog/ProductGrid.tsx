"use client";

import ProductCard from "./ProductCard";
import { useLayoutEffect, useRef, useState } from "react";

export type MiniProd = {
  id: string;
  title: string;
  href: string;
  thumbnail: string | null;
  price: number | null;
  currency_code: string | null;
  subtitle?: string | null;
};

export default function ProductGrid({
  items,
  loading = false,
  showRows = 0, // 0 = unlimited rows. If >0, clamp to `cols * showRows`
}: {
  items: MiniProd[];
  loading?: boolean;
  showRows?: number;
}) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [cols, setCols] = useState(4);

  useLayoutEffect(() => {
    const measure = () => {
      const el = gridRef.current;
      if (!el) return;
      const width = el.clientWidth;
      const isSm = window.matchMedia("(min-width: 640px)").matches;
      const cardW = isSm ? 220 : 210; // match CSS minmax below
      const gap = 16; // gap-4
      const c = Math.max(1, Math.floor((width + gap) / (cardW + gap)));
      setCols(c);
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (gridRef.current) ro.observe(gridRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const clamp =
    showRows && showRows > 0 ? Math.max(1, cols * showRows) : Number.POSITIVE_INFINITY;
  const visible = items.slice(0, clamp);
  const skeletonCount =
    showRows && showRows > 0 ? Math.max(1, cols * showRows) : Math.max(8, cols * 2);

  return (
    <div
      ref={gridRef}
      className="
        grid gap-4 justify-start
        [grid-template-columns:repeat(auto-fill,minmax(180px,210px))]
        sm:[grid-template-columns:repeat(auto-fill,minmax(180px,220px))]
      "
    >
      {!loading &&
        visible.map((p) => (
          <ProductCard key={p.id} {...p} />
        ))}

      {(loading || visible.length === 0) &&
        Array.from({ length: skeletonCount }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="aspect-[4/3] rounded-lg bg-slate-100" />
            <div className="mt-2 h-3 w-5/6 rounded bg-slate-100" />
            <div className="mt-2 h-3 w-1/2 rounded bg-slate-100" />
            <div className="mt-3 h-9 w-full rounded-lg bg-slate-200" />
          </div>
        ))}
    </div>
  );
}
