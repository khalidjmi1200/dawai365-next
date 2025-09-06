// src/app/api/cart/shipping-options/route.ts
import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { medusaFetch } from "@/lib/medusa-server"
import { CART_COOKIE_NAME } from "@/lib/env"

/**
 * GET /api/cart/shipping-options
 * Proxy to Medusa: GET /store/shipping-options?cart_id=...
 */
export async function GET() {
  const tag = "[api/cart/shipping-options GET]"
  const jar = await cookies()
  const cartId = jar.get(CART_COOKIE_NAME)?.value

  if (!cartId) {
    return NextResponse.json({ shipping_options: [] })
  }

  try {
    const data = await medusaFetch<{ shipping_options: any[] }>(
      `/shipping-options?cart_id=${encodeURIComponent(cartId)}`,
      { cache: "no-store" }
    )
    return NextResponse.json({ shipping_options: data?.shipping_options ?? [] })
  } catch (err: any) {
    console.error(tag, { cartId, err: err?.message || String(err) })
    return NextResponse.json({ shipping_options: [] }, { status: 200 })
  }
}
