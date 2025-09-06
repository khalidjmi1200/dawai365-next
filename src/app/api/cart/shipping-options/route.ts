import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { medusaFetch } from "@/lib/medusa-server";
import { CART_COOKIE_NAME } from "@/lib/env";

export async function GET() {
  const jar = await cookies();
  const cartId = jar.get(CART_COOKIE_NAME)?.value;
  if (!cartId) return NextResponse.json({ shipping_options: [] });

  // Medusa: GET /store/shipping-options?cart_id=...
  const data = await medusaFetch<{ shipping_options: any[] }>(`/shipping-options?cart_id=${cartId}`, { cache: "no-store" });
  return NextResponse.json(data);
}
