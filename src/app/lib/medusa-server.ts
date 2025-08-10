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