// src/hooks/use-wishlist.ts
"use client";
import { useEffect, useMemo, useRef, useState } from "react";

const KEY = "wishlist:v1";

export function useWishlist() {
  const [loading, setLoading] = useState(true);
  const [ids, setIds] = useState<string[]>([]);
  const readyRef = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      setIds(raw ? JSON.parse(raw) : []);
    } catch {
      setIds([]);
    } finally {
      setLoading(false);
      readyRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (!readyRef.current) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(ids));
    } catch {}
  }, [ids]);

  const isSaved = useMemo(() => {
    const set = new Set(ids);
    return (id: string) => set.has(id);
  }, [ids]);

  async function toggle(id: string) {
    setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  return { ready: !loading, loading, items: ids, isSaved, toggle };
}
