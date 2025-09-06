// src/app/api/cart/payment/sessions/route.ts
import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { medusaFetch } from "@/lib/medusa-server"
import { CART_COOKIE_NAME } from "@/lib/env"

const SAFE_FIELDS = [
  "id","email","currency_code",
  "region.id","region.name","region.currency_code",
  "shipping_address.*","billing_address.*","shipping_methods.*",
  "payment_session.*","payment_sessions.*","payment_collection.*",
  "items.id","items.title","items.thumbnail","items.quantity","items.variant_id","items.unit_price",
  "subtotal","shipping_total","tax_total","discount_total","total",
] as const

function fieldsParam(fs: readonly string[]) { return `fields=${encodeURIComponent(fs.join(","))}` }
async function fetchCartSnapshot(cartId: string) {
  const data = await medusaFetch<any>(`/carts/${cartId}?${fieldsParam(SAFE_FIELDS)}`, { cache: "no-store" })
  return data?.cart ?? data
}

/**
 * POST /api/cart/payment/sessions
 * Creates payment sessions for the current cart (classic flow).
 * Requires: cart cookie, typically email + shipping method already set.
 */
export async function POST() {
  const tag = "[api/cart/payment/sessions]"
  const jar = await cookies()
  const cartId = jar.get(CART_COOKIE_NAME)?.value
  if (!cartId) return NextResponse.json({ message: "no cart" }, { status: 400 })

  try {
    // Create sessions (Medusa accepts empty body)
    await medusaFetch(`/carts/${cartId}/payment-sessions`, {
      method: "POST",
      body: JSON.stringify({}),
    })

    const cart = await fetchCartSnapshot(cartId)
    const res = NextResponse.json({ cart, cart_id: cartId })
    res.cookies.set(CART_COOKIE_NAME, cartId, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60*60*24*30 })
    return res
  } catch (err: any) {
    console.error(tag, { cartId, err: err?.message || String(err) })
    return NextResponse.json({ message: err?.message || "failed to create payment sessions" }, { status: 400 })
  }
}
