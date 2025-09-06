// src/app/api/cart/contact/route.ts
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

/**
 * POST /api/cart/contact
 * Body: { email: string, phone?: string, metadata?: Record<string, any> }
 */
export async function POST(req: Request) {
  const tag = "[api/cart/contact]"
  const jar = await cookies()
  const cartId = jar.get(CART_COOKIE_NAME)?.value
  if (!cartId) return NextResponse.json({ message: "no cart" }, { status: 400 })

  try {
    const body = (await req.json().catch(() => ({}))) || {}
    const email = (body.email || "").toString().trim()
    if (!email) return NextResponse.json({ message: "email required" }, { status: 400 })

    const phone = (body.phone || "").toString().trim()
    const metadata = body.metadata && typeof body.metadata === "object" ? { ...body.metadata } : {}
    if (phone) (metadata as any).phone = phone

    await medusaFetch(`/carts/${cartId}`, {
      method: "POST",
      body: JSON.stringify({ email, metadata }),
    })

    const cart = await snapshot(cartId)
    return NextResponse.json({ cart, cart_id: cartId })
  } catch (err: any) {
    console.error(tag, { cartId, err: err?.message || String(err) })
    return NextResponse.json({ message: err?.message || "failed to set contact" }, { status: 400 })
  }
}
