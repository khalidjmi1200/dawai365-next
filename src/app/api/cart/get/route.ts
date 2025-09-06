// src/app/api/cart/get/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { medusaFetch } from "@/lib/medusa-server";
import { CART_COOKIE_NAME } from "@/lib/env";

// Only request properties that exist in your Medusa Cart entity.
// NOTE: Do NOT include "line_items.*" — it breaks Mikro-ORM validation.
const SAFE_FIELDS = [
  "id",
  "region.id",
  "region.currency_code",
  "currency",
  "currency_code",
  // cart items
  "items.id",
  "items.title",
  "items.thumbnail",
  "items.quantity",
  "items.unit_price",
  "items.total",
  "items.variant.id",
  "items.variant.title",
  // totals
  "subtotal",
  "shipping_total",
  "tax_total",
  "total",
  // shipping methods (optional)
  "shipping_methods.id",
].join(",");

async function fetchCartWithFields(cartId: string) {
  const url = `/carts/${cartId}?fields=${encodeURIComponent(SAFE_FIELDS)}`;
  const data = await medusaFetch<any>(url, { cache: "no-store" });
  return data?.cart ?? data;
}

async function fetchCartRaw(cartId: string) {
  // Fallback: no fields filter (maximum compatibility)
  const data = await medusaFetch<any>(`/carts/${cartId}`, { cache: "no-store" });
  return data?.cart ?? data;
}

export async function GET() {
  const jar = await cookies();
  const cartId = jar.get(CART_COOKIE_NAME)?.value;

  if (!cartId) {
    return NextResponse.json({ cart: null });
  }

  try {
    const cart = await fetchCartWithFields(cartId);
    return NextResponse.json({ cart });
  } catch (err) {
    // If a fields validation error ever happens again, try without fields.
    try {
      const cart = await fetchCartRaw(cartId);
      return NextResponse.json({ cart });
    } catch (err2: any) {
      return NextResponse.json(
        { cart: null, error: err2?.message ?? String(err2) },
        { status: 500 }
      );
    }
  }
}
