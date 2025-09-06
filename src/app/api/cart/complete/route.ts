// src/app/api/cart/complete/route.ts
import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { medusaFetch } from "@/lib/medusa-server"
import { CART_COOKIE_NAME } from "@/lib/env"

/**
 * POST /api/cart/complete
 * Proxies Medusa: POST /store/carts/:id/complete
 * Returns:
 *   - { type: "order", order }  → clears cart cookie
 *   - { type: "cart", cart }    → usually missing step, 409 status
 */
export async function POST() {
  const tag = "[api/cart/complete]"
  const jar = await cookies()
  const cartId = jar.get(CART_COOKIE_NAME)?.value

  if (!cartId) {
    return NextResponse.json({ message: "no cart" }, { status: 400 })
  }

  try {
    // Body should be JSON even if empty (some setups are strict)
    const result = await medusaFetch<any>(`/carts/${cartId}/complete`, {
      method: "POST",
      body: JSON.stringify({}),
    })

    // Success — created order
    if (result?.type === "order" && result?.order) {
      const res = NextResponse.json({
        type: "order",
        order: result.order,
        order_id: result.order?.id,
      })
      // Clear cart cookie so a new session starts next time
      res.cookies.set(CART_COOKIE_NAME, "", { path: "/", maxAge: 0 })
      return res
    }

    // Not ready yet — Medusa returns the cart back
    if (result?.type === "cart" && result?.cart) {
      // This typically means: missing email / shipping method / payment selection / authorization
      return NextResponse.json(
        { type: "cart", cart: result.cart, cart_id: cartId },
        { status: 409 }
      )
    }

    // Fallback: just bubble whatever came back
    return NextResponse.json({ ...result, cart_id: cartId })
  } catch (err: any) {
    console.error(tag, { cartId, err: err?.message || String(err) })
    return NextResponse.json(
      { message: err?.message || "failed to complete cart" },
      { status: 400 }
    )
  }
}
