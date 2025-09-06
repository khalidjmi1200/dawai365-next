// src/app/api/cart/address/shipping/route.ts
import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { medusaFetch } from "@/lib/medusa-server"
import { CART_COOKIE_NAME } from "@/lib/env"

const FIELDS = [
  "id","email","currency_code",
  "region.id","region.name","region.currency_code",
  "shipping_address.*","billing_address.*","shipping_methods.*",
  "payment_session.*","payment_sessions.*","payment_collection.*",
  "items.id","items.title","items.thumbnail","items.quantity","items.variant_id","items.unit_price",
  "subtotal","shipping_total","tax_total","discount_total","total",
] as const
const fields = `fields=${encodeURIComponent(FIELDS.join(","))}`

async function snapshot(cartId: string) {
  try {
    const d = await medusaFetch<any>(`/carts/${cartId}?${fields}`, { cache: "no-store" })
    return d?.cart ?? d
  } catch {
    const d = await medusaFetch<any>(`/carts/${cartId}`, { cache: "no-store" })
    return d?.cart ?? d
  }
}

function pickAllowedCountry(cart: any, requested?: string | null): string | null {
  const countries: Array<{ iso_2?: string }> =
    cart?.region?.countries || cart?.region_countries || []
  if (!countries?.length) return null
  const want = (requested || "").toString().trim().toLowerCase()
  if (want && countries.some((c) => c?.iso_2?.toLowerCase() === want)) return want
  return countries[0]?.iso_2?.toLowerCase() ?? null
}

/**
 * POST /api/cart/address/shipping
 */
export async function POST(req: Request) {
  const tag = "[api/cart/address/shipping]"
  const jar = await cookies()
  const cartId = jar.get(CART_COOKIE_NAME)?.value
  if (!cartId) return NextResponse.json({ message: "no cart" }, { status: 400 })

  try {
    const input = (await req.json().catch(() => ({}))) || {}
    const cart = await snapshot(cartId)
    const allowed = pickAllowedCountry(cart, input?.country_code)
    if (!allowed) return NextResponse.json({ message: "region has no countries" }, { status: 400 })

    const shipping_address = { ...input, country_code: allowed }

    await medusaFetch(`/carts/${cartId}`, {
      method: "POST",
      body: JSON.stringify({ shipping_address }),
    })

    const fresh = await snapshot(cartId)
    return NextResponse.json({ cart: fresh, cart_id: cartId, applied_country_code: allowed })
  } catch (err: any) {
    console.error(tag, { cartId, err: err?.message || String(err) })
    return NextResponse.json({ message: err?.message || "failed to set shipping address" }, { status: 400 })
  }
}
