// src/app/components/catalog/ProductCard.tsx
"use client";

import Link from "next/link";

type ProductCardProps = {
  id: string;
  title: string;
  href: string;
  thumbnail: string | null;
  price: number | null;        // current (discounted)
  currency_code: string | null;
  mrp?: number | null;         // original (for strike-through)
  subtitle?: string | null;
};

export default function ProductCard({
  id,
  title,
  href,
  thumbnail,
  price,
  currency_code,
  mrp,
  subtitle,
}: ProductCardProps) {
  const hasDiscount = typeof price === "number" && typeof mrp === "number" && mrp > price;
  const pct =
    hasDiscount ? Math.round(((mrp! - price!) / mrp!) * 100) : null;
  const save = hasDiscount ? Math.max(0, (mrp! - price!)) : null;

  const fmt = (amt?: number | null) =>
    amt == null
      ? ""
      : new Intl.NumberFormat(undefined, {
          style: "currency",
          currency: (currency_code || "INR").toUpperCase(),
          maximumFractionDigits: 0,
        }).format(amt);

  return (
    <Link
      href={href}
      className="group relative block rounded-2xl border border-slate-200 bg-white p-3 shadow-sm hover:shadow-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
      aria-labelledby={`title-${id}`}
    >
      {/* Corner badge when discounted */}
      {hasDiscount && (
        <div className="absolute right-2 top-2 z-10 rounded-full bg-rose-600 px-2 py-0.5 text-xs font-bold text-white shadow">
          {pct}% OFF
        </div>
      )}

      {/* Thumb */}
      <div className="aspect-[4/3] overflow-hidden rounded-lg bg-slate-100">
        {thumbnail ? (
          // If you prefer <Image>, swap here; keeping <img> minimal for now
          <img
            src={thumbnail}
            alt=""
            className="h-full w-full object-contain transition-transform duration-200 ease-out group-hover:scale-[1.02]"
            loading="lazy"
          />
        ) : null}
      </div>

      {/* Text */}
      <div id={`title-${id}`} className="mt-2 line-clamp-2 text-sm font-medium text-slate-900">
        {title}
      </div>
      {subtitle && <div className="mt-0.5 line-clamp-1 text-xs text-slate-500">{subtitle}</div>}

      {/* Price row */}
      <div className="mt-2 flex items-baseline gap-2">
        {price != null && (
          <div className="text-[15px] font-semibold text-emerald-700">{fmt(price)}</div>
        )}
        {hasDiscount && mrp != null && (
          <div className="text-xs text-slate-500 line-through">{fmt(mrp)}</div>
        )}
      </div>

      {/* Save line */}
      {hasDiscount && save != null && (
        <div className="mt-1 text-[11px] font-medium text-rose-700">
          You save {fmt(save)}
        </div>
      )}

      <div className="mt-3 grid h-9 place-items-center rounded-lg bg-emerald-600/10 text-sm font-semibold text-emerald-800 group-hover:bg-emerald-600/15">
        View
      </div>
    </Link>
  );
}
