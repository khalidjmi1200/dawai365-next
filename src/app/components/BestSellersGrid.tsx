"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Product = {
  id: string;
  title: string;
  handle: string;
  thumbnail?: string;
  variants: Array<{
    id: string;
    prices: Array<{
      amount: number;
      currency_code: string;
    }>;
  }>;
};

export default function BestSellersGrid() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBestSellers() {
      try {
        const res = await fetch("/api/deals-of-day?limit=12");
        const data = await res.json();
        setProducts(Array.isArray(data.items) ? data.items : []);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }
    fetchBestSellers();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="bg-slate-100 rounded-xl animate-pulse">
            <div className="aspect-square bg-slate-200 rounded-t-xl mb-3"></div>
            <div className="p-4 space-y-2">
              <div className="h-4 bg-slate-200 rounded"></div>
              <div className="h-3 bg-slate-200 rounded w-2/3"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-600">No best sellers found.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {products.map((product) => {
        const price = product.price;
        return (
          <Link
            key={product.id}
            href={product.href}
            className="group block bg-white rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all duration-200"
          >
            <div className="aspect-square bg-slate-50 rounded-t-xl overflow-hidden">
              {product.thumbnail ? (
                <img
                  src={product.thumbnail}
                  alt={product.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  No Image
                </div>
              )}
            </div>
            <div className="p-4">
              <h3 className="font-medium text-slate-900 text-sm line-clamp-2 mb-2">
                {product.title}
              </h3>
              {price && (
                <p className="text-lg font-semibold text-slate-900">
                  ₹{(price / 100).toFixed(2)}
                </p>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}