"use client";

import Link from "next/link";

type ProductCardProps = {
  id: string;
  title: string;
  href: string;
  thumbnail: string | null;
  price: number | null;        // minor units
  currency_code: string | null;
  subtitle?: string | null;
};

export default function ProductCard({
  id,
  title,
  href,
  thumbnail,
  price,
  currency_code,
  subtitle,
}: ProductCardProps) {
  return (
    <Link
      href={href}
      className="group block rounded-2xl border border-slate-200 bg-white p-3 shadow-sm hover:shadow-md transition"
    >
      <div className="aspect-[4/3] overflow-hidden rounded-lg bg-slate-100">
        {thumbnail && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbnail}
            alt={title}
            className="h-full w-full object-cover transition-transform group-hover:scale-[1.02]"
            loading="lazy"
          />
        )}
      </div>

      <div className="mt-2 text-sm font-medium text-slate-900 line-clamp-2">
        {title}
      </div>
      {subtitle && (
        <div className="text-xs text-slate-600 line-clamp-1">{subtitle}</div>
      )}

      {price != null && (
        <div className="mt-1 text-[15px] font-semibold text-slate-800">
          {new Intl.NumberFormat(undefined, {
            style: "currency",
            currency: currency_code || "INR",
            maximumFractionDigits: 0,
          }).format(price / 100)}
        </div>
      )}

      <div className="mt-3 grid place-items-center h-9 rounded-lg bg-emerald-600/10 text-emerald-800 text-sm font-semibold">
        View
      </div>
    </Link>
  );
}
