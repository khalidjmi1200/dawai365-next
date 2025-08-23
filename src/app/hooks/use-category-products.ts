// src/hooks/use-category-products.ts
"use client";

import { useEffect, useState } from "react";

export type CategoryCardItem = {
  id: string;
  href: string;
  label: string;
  thumbnail?: string | null;
  price?: number | null;
  currency_code?: string | null;
};

export function useCategoryProducts(categoryId: string | null, limit = 20) {
  const [items, setItems] = useState<CategoryCardItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let abort = false;
    const controller = new AbortController();

    async function run() {
      if (!categoryId) {
        setItems([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const url = `/api/category-products?categoryId=${encodeURIComponent(categoryId)}&limit=${limit}`;
        const res = await fetch(url, { signal: controller.signal, cache: "no-store" });
        const json = await res.json().catch(() => ({ items: [] }));
        if (!abort) setItems(Array.isArray(json.items) ? json.items : []);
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
  }, [categoryId, limit]);

  return { items, loading };
}
