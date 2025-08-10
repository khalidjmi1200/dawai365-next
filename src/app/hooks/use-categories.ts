"use client";
import { useEffect, useState } from "react";
import { fetchStoreCategories } from "./../lib/medusa";

export function useCategoriesTree() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const cats = await fetchStoreCategories();
        if (active) setData(cats);
      } catch (e: any) {
        if (active) setError(e?.message || "Error");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  return { data, loading, error };
}