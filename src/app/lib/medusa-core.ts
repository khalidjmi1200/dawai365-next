// src/app/lib/medusa-core.ts
import axios from "axios";
import { MEDUSA_BASE_URL, MEDUSA_STORE_URL, MEDUSA_PUBLISHABLE_KEY } from "@/lib/env";

export const adminApi = axios.create({
  baseURL: MEDUSA_BASE_URL,
  headers: { "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY },
});

export const storeApi = axios.create({
  baseURL: MEDUSA_STORE_URL,
  headers: { "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY },
});

export async function medusaFetch<T>(
  path: string,
  init?: RequestInit & { revalidate?: number }
): Promise<T> {
  const { revalidate = 0, ...rest } = init || {};
  const res = await fetch(`${MEDUSA_STORE_URL}${path}`, {
    ...rest,
    headers: {
      "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
      "content-type": "application/json",
      ...(rest?.headers || {}),
    },
    next: { revalidate },
    cache: rest.method && rest.method !== "GET" ? "no-store" : rest.cache,
  });
  if (!res.ok) {
    let body = "";
    try { body = await res.text(); } catch {}
    throw new Error(`medusaFetch ${path} failed: ${res.status} ${body || ""}`);
  }
  return (await res.json()) as T;
}

export function errMsg(e: unknown) {
  return (e as any)?.message || String(e);
}
