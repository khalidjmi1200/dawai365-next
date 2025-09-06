// src/app/api/cart/_helpers.ts
import { medusaFetch } from "@/lib/medusa-server";

export async function getCart(cartId: string) {
  const data = await medusaFetch<any>(`/carts/${cartId}`, { cache: "no-store" });
  return data?.cart ?? data;
}

export function pickAllowedCountry(cart: any, requested?: string | null): string | null {
  const countries: Array<{ iso_2?: string }> = cart?.region?.countries || cart?.region_countries || [];
  if (!countries?.length) return null;
  const want = (requested || "").toString().trim().toLowerCase();
  if (want && countries.some((c) => c?.iso_2?.toLowerCase() === want)) return want;
  return countries[0]?.iso_2?.toLowerCase() ?? null;
}
