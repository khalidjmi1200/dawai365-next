// src/app/api/cart/route.ts
import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { medusaFetch } from "@/lib/medusa-server"
import { CART_COOKIE_NAME } from "@/lib/env"

const SAFE_FIELDS = [
  "id","email","currency_code",
  "region.id","region.name","region.currency_code",
  "shipping_address.*","billing_address.*","shipping_methods.*",
  "items.id","items.title","items.thumbnail","items.quantity","items.variant_id","items.unit_price",
  "subtotal","shipping_total","tax_total","discount_total","total",
] as const

function fieldsParam(fs: readonly string[]) { return `fields=${encodeURIComponent(fs.join(","))}` }

async function fetchCartSnapshot(cartId: string) {
  const data = await medusaFetch<any>(`/carts/${cartId}?${fieldsParam(SAFE_FIELDS)}`, { cache: "no-store" })
  return data?.cart ?? data
}

async function findRegionId(preferred?: { region_id?: string; country_code?: string | null }) {
  if (preferred?.region_id) return preferred.region_id
  const { regions } = await medusaFetch<{ regions: any[] }>(`/regions`, { cache: "no-store" })
  if (!regions?.length) throw new Error("No regions configured in Medusa")
  const want = (preferred?.country_code || "").trim().toLowerCase()
  if (want) {
    const match = regions.find((r) => (r.countries ?? []).some((c: any) => (c.iso_2 || c.iso_3)?.toLowerCase() === want))
    if (match?.id) return match.id
  }
  return regions[0].id
}

export async function POST(req: Request) {
  const tag = "[api/cart POST]"
  const jar = await cookies()
  const existingId = jar.get(CART_COOKIE_NAME)?.value

  try {
    if (existingId) {
      const cart = await fetchCartSnapshot(existingId)
      return NextResponse.json({ cart, cart_id: existingId })
    }

    const body = (await req.json().catch(() => ({}))) || {}
    const region_id = await findRegionId({ region_id: body.region_id, country_code: body.country_code })
    const payload: any = { region_id }
    if (body?.sales_channel_id) payload.sales_channel_id = body.sales_channel_id

    const created = await medusaFetch<any>(`/carts`, { method: "POST", body: JSON.stringify(payload) })
    const cart = created?.cart ?? created

    const res = NextResponse.json({ cart, cart_id: cart?.id })
    res.cookies.set(CART_COOKIE_NAME, cart.id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 })
    return res
  } catch (err: any) {
    console.error(tag, { err: err?.message || String(err), cartId: existingId })
    return NextResponse.json({ message: err?.message || "Failed to ensure cart" }, { status: 400 })
  }
}

export async function GET() {
  const tag = "[api/cart GET]"
  const jar = await cookies()
  const cartId = jar.get(CART_COOKIE_NAME)?.value
  if (!cartId) return NextResponse.json({ message: "no cart" }, { status: 404 })
  try {
    const cart = await fetchCartSnapshot(cartId)
    return NextResponse.json({ cart, cart_id: cartId })
  } catch (err: any) {
    console.error(tag, { err: err?.message || String(err), cartId })
    return NextResponse.json({ message: "Failed to fetch cart" }, { status: 400 })
  }
}
