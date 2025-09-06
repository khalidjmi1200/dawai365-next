// src/app/api/cart/payment/session/route.ts
import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { medusaFetch } from "@/lib/medusa-server"
import { CART_COOKIE_NAME, MEDUSA_DEFAULT_PROVIDER_ID } from "@/lib/env"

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
async function getRegionProviders(regionId: string) {
  const data = await medusaFetch<{ region: { payment_providers?: { id: string }[] } }>(
    `/regions/${regionId}?fields=id,name,payment_providers.id`,
    { cache: "no-store" }
  )
  return data?.region?.payment_providers ?? []
}

/**
 * POST /api/cart/payment/session
 * Body: { provider_id?: string }
 * Selects one provider for the cart (classic flow). If not provided, we pick a sensible default.
 */
export async function POST(req: Request) {
  const tag = "[api/cart/payment/session]"
  const jar = await cookies()
  const cartId = jar.get(CART_COOKIE_NAME)?.value
  if (!cartId) return NextResponse.json({ message: "no cart" }, { status: 400 })

  try {
    const body = (await req.json().catch(() => ({}))) || {}
    let provider_id: string | undefined = (body.provider_id || "").toString().trim() || undefined

    // If no provider explicitly passed, choose from the cart's region
    if (!provider_id) {
      const cart = await fetchCartSnapshot(cartId)
      const regionId = cart?.region?.id
      const providers = regionId ? await getRegionProviders(regionId) : []
      provider_id =
        providers.find((p) => p.id?.includes("system"))?.id ||
        providers.find((p) => !!p.id)?.id ||
        MEDUSA_DEFAULT_PROVIDER_ID
    }

    if (!provider_id) {
      return NextResponse.json({ message: "no payment provider available" }, { status: 400 })
    }

    // Make sure sessions exist (idempotent-ish): try creating, ignore errors
    try {
      await medusaFetch(`/carts/${cartId}/payment-sessions`, {
        method: "POST",
        body: JSON.stringify({}),
      })
    } catch { /* ignore */ }

    // Select the provider
    await medusaFetch(`/carts/${cartId}/payment-session`, {
      method: "POST",
      body: JSON.stringify({ provider_id }),
    })

    const cart = await fetchCartSnapshot(cartId)
    return NextResponse.json({ cart, cart_id: cartId, provider_id })
  } catch (err: any) {
    console.error(tag, { cartId, err: err?.message || String(err) })
    return NextResponse.json({ message: err?.message || "failed to select payment provider" }, { status: 400 })
  }
}
