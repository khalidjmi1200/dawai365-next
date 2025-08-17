// src/components/products/RelatedRailClient.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toMajor } from "@/lib/money";
import { track } from "@/lib/analytics";
import type { RelatedItem } from "./RelatedProducts";

export default function RelatedRailClient({ items }: { items: RelatedItem[] }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);

  // Track list view once when it enters viewport
  useEffect(() => {
    if (!wrapRef.current) return;
    let seen = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (seen) return;
        if (entries.some((e) => e.isIntersecting)) {
          seen = true;
          track("view_item_list", {
            list_id: "related",
            items: items.slice(0, 12).map((p) => ({
              item_id: p.handle || p.slug || p.id,
              item_name: p.title,
            })),
          });
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -30% 0px", threshold: 0 }
    );
    io.observe(wrapRef.current);
    return () => io.disconnect();
  }, [items]);

  const handleScroll = (dir: "left" | "right") => {
    const el = wrapRef.current?.querySelector<HTMLDivElement>("[data-rail]");
    if (!el) return;
    const delta = Math.round(el.clientWidth * 0.85) * (dir === "left" ? -1 : 1);
    el.scrollBy({ left: delta, behavior: "smooth" });
  };

  return (
    <div className="relative">
      {/* Edge fades */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-white to-transparent rounded-l-xl" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white to-transparent rounded-r-xl" />

      {/* Arrows */}
      <button
        type="button"
        aria-label="Scroll left"
        onClick={() => handleScroll("left")}
        className="absolute left-1 top-1/2 -translate-y-1/2 z-10 grid h-8 w-8 place-items-center rounded-full border bg-white shadow hover:bg-slate-50"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        aria-label="Scroll right"
        onClick={() => handleScroll("right")}
        className="absolute right-1 top-1/2 -translate-y-1/2 z-10 grid h-8 w-8 place-items-center rounded-full border bg-white shadow hover:bg-slate-50"
      >
        <ChevronRight className="h-4 w-4" />
      </button>

      {/* Rail */}
      <div ref={wrapRef} className="relative">
        <div
          data-rail
          className="no-scrollbar overflow-x-auto"
          style={{ overflowY: "hidden" }}
          role="list"
          aria-label="Related products list"
        >
          <div className="flex gap-3 pb-1 snap-x snap-mandatory">
            {items.map((p) => (
              <Card key={p.id} item={p} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Card({ item }: { item: RelatedItem }) {
  const href = `/products/${encodeURIComponent(item.handle || item.slug || item.id)}`;
  const img = item.images?.[0]?.url || item.thumbnail || "/placeholder.svg";
  const v = item.variants?.[0];
  const priceMajor = typeof v?.price === "number" ? toMajor(v.price) : null;
  const currency = (v?.currency_code || "INR").toUpperCase();

  const onClick = () => {
    track("select_item", {
      list_id: "related",
      item_id: item.handle || item.slug || item.id,
      item_name: item.title,
      price: priceMajor ?? undefined,
      currency,
    });
  };

  return (
    <Link
      href={href}
      role="listitem"
      onClick={onClick}
      className="
        snap-start shrink-0
        w-[220px] sm:w-[240px] lg:w-[260px]
        rounded-xl border bg-white p-3 shadow-sm hover:shadow-md transition
      "
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-neutral-100">
        <Image
          src={img}
          alt={item.title}
          fill
          className="object-contain"
          sizes="(min-width:1024px) 260px, 45vw"
          priority={false}
        />
      </div>

      <div className="mt-2 min-h-[2.5rem]">
        <div className="line-clamp-2 text-sm font-medium text-slate-900">{item.title}</div>
      </div>

      {priceMajor != null && (
        <div className="mt-1 text-[13px] font-semibold">
          {new Intl.NumberFormat(undefined, { style: "currency", currency }).format(priceMajor)}
        </div>
      )}
    </Link>
  );
}
