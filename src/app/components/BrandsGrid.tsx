"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Brand = {
  name: string;
  manufacturer: string;
  slug: string;
  logo_url?: string;
  description?: string;
};

export default function BrandsGrid() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBrands() {
      try {
        const res = await fetch("/api/brands");
        const data = await res.json();
        setBrands(Array.isArray(data.brands) ? data.brands : []);
      } catch {
        setBrands([]);
      } finally {
        setLoading(false);
      }
    }
    fetchBrands();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="p-6 bg-slate-100 rounded-xl animate-pulse">
            <div className="w-24 h-16 bg-slate-200 rounded mx-auto mb-3"></div>
            <div className="h-4 bg-slate-200 rounded mb-2"></div>
            <div className="h-3 bg-slate-200 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
      {brands.map((brand) => (
        <Link
          key={brand.slug}
          href={`/brands/${brand.slug}`}
          className="group block p-6 bg-white rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all duration-200"
        >
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-24 h-16 flex items-center justify-center">
              {brand.logo_url ? (
                <img
                  src={brand.logo_url}
                  alt={brand.name}
                  className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-200"
                />
              ) : (
                <div className="text-xs font-semibold text-slate-700">
                  {brand.name}
                </div>
              )}
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 text-sm">{brand.name}</h3>
              <p className="text-xs text-slate-600 mt-1">{brand.manufacturer}</p>
              {brand.description && (
                <p className="text-xs text-slate-500 mt-1">{brand.description}</p>
              )}
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}