// src/app/api/cart/place-order/route.ts
import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { medusaFetch } from "@/lib/medusa-server"
import { CART_COOKIE_NAME } from "@/lib/env"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/**
 * POST /api/cart/place-order
 * Proxies to Medusa v2: POST /store/carts/:id/complete
 * Docs: completing the cart places the order after payment is ready. 
 */
export async function POST() {
  const tag = "[api/cart/place-order]"
  const jar = await cookies()
  const cartId = jar.get(CART_COOKIE_NAME)?.value
  if (!cartId) return NextResponse.json({ message: "no cart" }, { status: 400 })

  try {
    // Complete the cart → place order
    const result = await medusaFetch<any>(`/carts/${cartId}/complete`, {
      method: "POST",
      body: JSON.stringify({}), // body required by some setups
    })

    // Medusa returns either { type: 'order', order } or other payloads if async
    return NextResponse.json(result)
  } catch (err: any) {
    console.error(tag, { cartId, err: err?.message || String(err) })
    return NextResponse.json({ message: err?.message || "failed to place order" }, { status: 400 })
  }
}
