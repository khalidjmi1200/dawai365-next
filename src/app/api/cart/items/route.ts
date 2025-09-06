// src/app/api/cart/items/route.ts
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
  try {
    const data = await medusaFetch<any>(`/carts/${cartId}?${fieldsParam(SAFE_FIELDS)}`, { cache: "no-store" })
    return data?.cart ?? data
  } catch {
    const data = await medusaFetch<any>(`/carts/${cartId}`, { cache: "no-store" })
    return data?.cart ?? data
  }
}

/**
 * POST /api/cart/items
 * Body: { variant_id: string, quantity: number, metadata?: Record<string,any> }
 */
export async function POST(req: Request) {
  const tag = "[api/cart/items POST]"
  const jar = await cookies()
  const cartId = jar.get(CART_COOKIE_NAME)?.value
  if (!cartId) return NextResponse.json({ message: "no cart" }, { status: 400 })

  try {
    const body = (await req.json().catch(() => ({}))) || {}
    const variant_id = String(body?.variant_id || "").trim()
    const qtyNum = Number(body?.quantity)

    if (!variant_id) return NextResponse.json({ message: "variant_id required" }, { status: 400 })
    if (!Number.isFinite(qtyNum) || qtyNum <= 0)
      return NextResponse.json({ message: "quantity must be a positive number" }, { status: 400 })

    const payload: any = { variant_id, quantity: Math.floor(qtyNum) }
    if (body?.metadata && typeof body.metadata === "object") payload.metadata = body.metadata

    await medusaFetch(`/carts/${cartId}/line-items`, {
      method: "POST",
      body: JSON.stringify(payload),
    })

    const cart = await fetchCartSnapshot(cartId)
    const res = NextResponse.json({ cart, cart_id: cartId })
    res.cookies.set(CART_COOKIE_NAME, cartId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    })
    return res
  } catch (err: any) {
    console.error(tag, { cartId, err: err?.message || String(err) })
    return NextResponse.json({ message: err?.message || "failed to add item" }, { status: 400 })
  }
}
