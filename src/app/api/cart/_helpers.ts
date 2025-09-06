// src/app/api/cart/_helpers.ts
import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { CART_COOKIE_NAME, COOKIE_MAX_AGE_DAYS } from "@/lib/env"
import { medusaFetch } from "@/lib/medusa-server"

export async function getCookieStore() {
  return await cookies()
}

export async function getCartId(): Promise<string | null> {
  const jar = await getCookieStore()
  return jar.get(CART_COOKIE_NAME)?.value ?? null
}

export function setCartIdCookie(res: NextResponse, cartId: string) {
  res.cookies.set(CART_COOKIE_NAME, cartId, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: COOKIE_MAX_AGE_DAYS * 24 * 60 * 60,
  })
}

export type MinimalCart = {
  id: string
  region_id?: string
  region?: { id: string; name?: string; countries?: Array<{ iso_2?: string }> }
  items?: Array<any>
  shipping_methods?: Array<any>
  currency_code?: string
  total?: number
  subtotal?: number
  shipping_total?: number
  tax_total?: number
  shipping_address?: { country_code?: string | null }
  billing_address?: { country_code?: string | null }
}

export async function fetchCart(cartId: string, fields?: string) {
  const query = fields ? `?fields=${encodeURIComponent(fields)}` : ""
  const data = await medusaFetch<{ cart: MinimalCart }>(`/carts/${cartId}${query}`)
  return data?.cart ?? (data as any)
}

export async function ensurePaymentSessions(cartId: string, providerId: string) {
  try {
    await medusaFetch(`/carts/${cartId}/payment-sessions`, {
      method: "POST",
      body: JSON.stringify({ provider_id: providerId }),
    })
    return
  } catch (e: any) {
    const msg = String(e?.message || "").toLowerCase()
    const needsCollection = msg.includes("payment collection") || msg.includes("collection")

    if (!needsCollection) throw e

    const pc = await medusaFetch<any>(`/payment-collections`, {
      method: "POST",
      body: JSON.stringify({ cart_id: cartId }),
    })
    const collectionId = pc?.payment_collection?.id || pc?.id
    if (!collectionId) throw new Error("Failed to create payment collection")

    await medusaFetch(`/payment-collections/${collectionId}/sessions`, {
      method: "POST",
      body: JSON.stringify({ provider_id: providerId }),
    })

    await medusaFetch(`/carts/${cartId}/payment-sessions`, {
      method: "POST",
      body: JSON.stringify({ provider_id: providerId }),
    })
  }
}

export function pickAllowedCountry(cart: MinimalCart, requested?: string | null): string | null {
  const countries = cart?.region?.countries || []
  if (!countries.length) return null
  const want = (requested || "").toString().trim().toLowerCase()
  if (want && countries.some(c => c?.iso_2?.toLowerCase() === want)) return want
  return countries[0]?.iso_2?.toLowerCase() ?? null
}
