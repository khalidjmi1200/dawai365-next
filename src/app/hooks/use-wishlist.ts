"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

export function useWishlist() {
  const [items, setItems] = useState<string[] | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch("/api/account/wishlist", { cache: "no-store" });
        const json = (await res.json()) as { items?: string[] };
        if (alive) setItems(json.items ?? []);
      } catch {
        if (alive) setItems([]);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const isSaved = useCallback(
    (slug?: string) => (!!slug && !!items?.includes(slug)),
    [items]
  );

  const add = useCallback(async (slug: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/account/wishlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      const json = (await res.json()) as { items?: string[] };
      setItems(json.items ?? []);
      return true;
    } finally {
      setLoading(false);
    }
  }, []);

  const remove = useCallback(async (slug: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/account/wishlist/${encodeURIComponent(slug)}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { items?: string[] };
      setItems(json.items ?? []);
      return true;
    } finally {
      setLoading(false);
    }
  }, []);

  const toggle = useCallback(
    async (slug: string) => (isSaved(slug) ? remove(slug) : add(slug)),
    [isSaved, add, remove]
  );

  return useMemo(
    () => ({ items: items ?? [], ready: items !== null, loading, isSaved, add, remove, toggle }),
    [items, loading, isSaved, add, remove, toggle]
  );
}
