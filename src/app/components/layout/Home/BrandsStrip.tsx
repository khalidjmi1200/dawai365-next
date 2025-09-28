"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Brand = {
  name: string;
  manufacturer: string;
  slug: string;
  product_count: number;
  logo_url?: string;
};

export default function BrandsStrip() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBrands() {
      try {
        const res = await fetch("/api/brands");
        const data = await res.json();
        setBrands(Array.isArray(data.brands) ? data.brands.slice(0, 12) : []);
      } catch {
        setBrands([]);
      } finally {
        setLoading(false);
      }
    }
    fetchBrands();
  }, []);

  return (
    <section>
      <h2 className="mb-3 text-lg font-bold text-slate-900">Top Brands</h2>
      <div className="no-scrollbar -mx-2 flex gap-4 overflow-x-auto py-2">
        {loading ? (
          Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="shrink-0 h-14 w-28 rounded-xl border border-slate-200 bg-slate-100 animate-pulse" />
          ))
        ) : (
          brands.map((brand) => (
            <Link
              key={brand.slug}
              href={`/brands/${brand.slug}`}
              className="shrink-0 h-14 w-28 rounded-xl border border-slate-200 bg-white p-2 hover:bg-slate-50 transition-colors flex items-center justify-center"
            >
              {brand.logo_url ? (
                <img
                  src={brand.logo_url}
                  alt={brand.name}
                  className="max-w-full max-h-full object-contain"
                />
              ) : (
                <div className="text-xs font-semibold text-slate-700 text-center leading-tight">
                  {brand.manufacturer}
                </div>
              )}
            </Link>
          ))
        )}
      </div>
    </section>
  );
}
