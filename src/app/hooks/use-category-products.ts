// src/app/hooks/use-category-products.ts
"use client";

import { useEffect, useRef, useState } from "react";

type MiniProd = {
  id: string;
  handle: string;
  label: string;
  href: string;
  thumbnail: string | null;
  price: number | null;
  currency_code: string | null;
};

export function useCategoryProducts(categoryId: string | null, limit = 10) {
  const cache = useRef<Map<string, MiniProd[]>>(new Map());
  const [items, setItems] = useState<MiniProd[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let aborted = false;

    if (!categoryId) {
      setItems([]);
      setLoading(false);
      return;
    }

    const cached = cache.current.get(categoryId);
    if (cached) {
      setItems(cached);
      setLoading(false);
      return;
    }

    setLoading(true);
    const ctrl = new AbortController();

    const url = new URL("/api/search/products", window.location.origin);
    url.searchParams.set("limit", String(limit));
    // Note: route supports category_id and category_id[]
    url.searchParams.append("category_id", categoryId);

    fetch(url.toString(), { signal: ctrl.signal, cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (aborted) return;
        const list: MiniProd[] = Array.isArray(data?.items) ? data.items : [];
        cache.current.set(categoryId, list);
        setItems(list);
      })
      .catch(() => {
        if (!aborted) setItems([]);
      })
      .finally(() => !aborted && setLoading(false));

    return () => {
      aborted = true;
      ctrl.abort();
    };
  }, [categoryId, limit]);

  return { items, loading };
}
