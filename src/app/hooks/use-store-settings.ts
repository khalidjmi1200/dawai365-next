"use client";
import { useEffect, useState } from "react";
import type { StoreSettings } from "../data/store-settings";

export function useStoreSettings() {
  const [data, setData] = useState<StoreSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch("/api/store-settings", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to load settings");
        const json: StoreSettings = await res.json();
        if (mounted) setData(json);
      } catch (e: any) {
        if (mounted) setError(e?.message || "Error");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return { data, loading, error };
}