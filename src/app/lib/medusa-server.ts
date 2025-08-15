import { MEDUSA_STORE_URL, MEDUSA_PUBLISHABLE_KEY } from "./env";

export async function fetchStoreJSON<T>(path: string, init?: RequestInit & { revalidate?: number }) {
  const { revalidate = 60, ...rest } = init || {};
  const res = await fetch(`${MEDUSA_STORE_URL}${path}`, {
    ...rest,
    headers: {
      "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
      "content-type": "application/json",
      ...(rest?.headers || {}),
    },
    next: { revalidate },
  });
  if (!res.ok) throw new Error(`fetch ${path} failed: ${res.status}`);
  return (await res.json()) as T;
}


export async function medusaFetch<T = any>(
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
    // ensure dynamic for mutations; callers can override `revalidate`
    next: { revalidate },
    cache: rest.method && rest.method !== "GET" ? "no-store" : rest.cache,
  });
  if (!res.ok) {
    // optional: include response body for easier debugging
    let body = "";
    try { body = await res.text(); } catch {}
    throw new Error(`medusaFetch ${path} failed: ${res.status} ${body || ""}`);
  }
  // parse JSON if available; Medusa Store API returns JSON
  return (await res.json()) as T;
}


// export const fetchStoreJSON = medusaFetch;
