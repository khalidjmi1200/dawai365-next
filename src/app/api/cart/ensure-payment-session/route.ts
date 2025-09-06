// src/app/api/cart/ensure-payment-session/route.ts
// Robust v2 flow: ensure Payment Collection exists, then initialize a payment session.
// Tries /payment-sessions first, then falls back to /sessions and /sessions/batch if needed.

import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { medusaFetch } from "@/lib/medusa-server"
import { CART_COOKIE_NAME, MEDUSA_DEFAULT_PROVIDER_ID } from "@/lib/env"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// keep snapshot fields minimal (avoid legacy payment_session*)
const SAFE_FIELDS = [
  "id", "email", "currency_code",
  "region.id","region.name","region.currency_code",
  "shipping_address.*","billing_address.*","shipping_methods.*",
  "items.id","items.title","items.thumbnail","items.quantity","items.variant_id","items.unit_price",
  "subtotal","shipping_total","tax_total","discount_total","total",
] as const
const fields = `fields=${encodeURIComponent(SAFE_FIELDS.join(","))}`

async function snapshot(cartId: string) {
  try {
    const d = await medusaFetch<any>(`/carts/${cartId}?${fields}`, { cache: "no-store" })
    return d?.cart ?? d
  } catch {
    const d = await medusaFetch<any>(`/carts/${cartId}`, { cache: "no-store" })
    return d?.cart ?? d
  }
}

async function getRegionProviders(regionId: string) {
  const d = await medusaFetch<{ region: { payment_providers?: { id: string }[] } }>(
    `/regions/${regionId}?fields=id,payment_providers.id`,
    { cache: "no-store" }
  )
  return d?.region?.payment_providers ?? []
}

async function ensurePaymentCollection(cartId: string): Promise<string> {
  // Try to create a payment collection for cart; if it already exists, read it
  try {
    const created = await medusaFetch<any>(`/payment-collections`, {
      method: "POST",
      body: JSON.stringify({ cart_id: cartId }),
    })
    return created?.payment_collection?.id || created?.id
  } catch {
    const data = await medusaFetch<any>(`/carts/${cartId}?fields=id,payment_collection.id`, { cache: "no-store" })
    const cart = data?.cart ?? data
    const pc = cart?.payment_collection
    // Some builds may return an array — pick first truthy id
    return (Array.isArray(pc) ? pc[0]?.id : pc?.id) as string
  }
}

async function initPaymentSession(pcId: string, provider_id: string) {
  // Preferred (v2.5+): /payment-sessions
  try {
    return await medusaFetch(`/payment-collections/${pcId}/payment-sessions`, {
      method: "POST",
      body: JSON.stringify({ provider_id }),
    })
  } catch (e: any) {
    if ((e?.message || "").includes("404")) {
      // Older variants: /sessions … and batch manager
      try {
        return await medusaFetch(`/payment-collections/${pcId}/sessions`, {
          method: "POST",
          body: JSON.stringify({ provider_id }),
        })
      } catch (e2: any) {
        if ((e2?.message || "").includes("404")) {
          // Last resort: manage multiple via batch & mark selected
          return await medusaFetch(`/payment-collections/${pcId}/sessions/batch`, {
            method: "POST",
            body: JSON.stringify({ sessions: [{ provider_id, is_selected: true }] }),
          })
        }
        throw e2
      }
    }
    throw e
  }
}

export async function POST(req: Request) {
  const tag = "[api/cart/ensure-payment-session]"
  const jar = await cookies()
  const cartId = jar.get(CART_COOKIE_NAME)?.value
  if (!cartId) return NextResponse.json({ message: "no cart" }, { status: 400 })

  try {
    const body = (await req.json().catch(() => ({}))) || {}
    let provider_id: string | undefined = (body.provider_id || "").toString().trim() || undefined

    // pick a provider if not provided: prefer manual/system; else first region provider; else env default
    if (!provider_id) {
      try {
        const { cart } = await medusaFetch<any>(`/carts/${cartId}?fields=id,region.id`, { cache: "no-store" })
        const regionId = cart?.region?.id
        if (regionId) {
          const providers = await getRegionProviders(regionId)
          provider_id =
            providers.find((p) => p.id?.includes("system"))?.id ||
            providers.find((p) => p.id?.includes("manual"))?.id ||
            providers[0]?.id ||
            MEDUSA_DEFAULT_PROVIDER_ID
        }
      } catch {}
    }
    if (!provider_id) {
      return NextResponse.json({ message: "no payment provider available in region" }, { status: 400 })
    }

    const pcId = await ensurePaymentCollection(cartId)
    if (!pcId) return NextResponse.json({ message: "could not ensure payment collection" }, { status: 400 })

    await initPaymentSession(pcId, provider_id)

    // success
    const res = NextResponse.json({ ok: true, cart_id: cartId, payment_collection_id: pcId, provider_id })
    res.cookies.set(CART_COOKIE_NAME, cartId, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 })
    return res
  } catch (err: any) {
    console.error(tag, { cartId, err: err?.message || String(err) })
    return NextResponse.json({ message: err?.message || "failed to initialize payment" }, { status: 400 })
  }
}
