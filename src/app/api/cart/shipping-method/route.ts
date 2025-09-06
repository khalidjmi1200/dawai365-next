// src/app/api/cart/shipping-method/route.ts
import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { medusaFetch } from "@/lib/medusa-server"
import { CART_COOKIE_NAME } from "@/lib/env"

const SAFE_FIELDS = [
  "id",
  "email",
  "currency_code",
  "region.id",
  "region.name",
  "region.currency_code",
  "shipping_address.*",
  "billing_address.*",
  "shipping_methods.*",
  "payment_session.*",
  "payment_sessions.*",
  "payment_collection.*",
  "items.id",
  "items.title",
  "items.thumbnail",
  "items.quantity",
  "items.variant_id",
  "items.unit_price",
  "subtotal",
  "shipping_total",
  "tax_total",
  "discount_total",
  "total",
] as const

function fieldsParam(fs: readonly string[]) {
  return `fields=${encodeURIComponent(fs.join(","))}`
}
async function fetchCartSnapshot(cartId: string) {
  const data = await medusaFetch<any>(`/carts/${cartId}?${fieldsParam(SAFE_FIELDS)}`, {
    cache: "no-store",
  })
  return data?.cart ?? data
}

/**
 * POST /api/cart/shipping-method
 * Body: { option_id: string }
 * Proxy to Medusa: POST /store/carts/:id/shipping-methods
 */
export async function POST(req: Request) {
  const tag = "[api/cart/shipping-method POST]"
  const jar = await cookies()
  const cartId = jar.get(CART_COOKIE_NAME)?.value

  if (!cartId) {
    return NextResponse.json({ message: "no cart" }, { status: 400 })
  }

  try {
    const body = (await req.json().catch(() => ({}))) || {}
    const option_id = (body.option_id || body.optionId || "").toString().trim()
    if (!option_id) {
      return NextResponse.json({ message: "option_id required" }, { status: 400 })
    }

    await medusaFetch(`/carts/${cartId}/shipping-methods`, {
      method: "POST",
      body: JSON.stringify({ option_id }),
    })

    const cart = await fetchCartSnapshot(cartId)
    return NextResponse.json({ cart, cart_id: cartId })
  } catch (err: any) {
    console.error(tag, { cartId, err: err?.message || String(err) })
    return NextResponse.json(
      { message: err?.message || "failed to set shipping method" },
      { status: 400 }
    )
  }
}
