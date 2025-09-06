// src/app/api/cart/payment-options/route.ts
import { NextResponse } from "next/server"
import { getCartId, fetchCart } from "../_helpers"
import { medusaFetch } from "@/lib/medusa-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const cartId = await getCartId()
    if (!cartId) return NextResponse.json({ options: [] })

    const cart = await fetchCart(cartId, "id,region.id")
    if (!cart?.region?.id) return NextResponse.json({ options: [] })

    const { region } = await medusaFetch<{ region: { payment_providers?: { id: string }[] } }>(
      `/regions/${cart.region.id}?fields=id,payment_providers.id`
    )

    const options = (region?.payment_providers || []).map(({ id }) => ({
      id,
      label: id?.includes("system")
        ? "Cash on Delivery / Manual"
        : id?.includes("stripe")
        ? "Stripe"
        : id,
    }))

    return NextResponse.json({ options })
  } catch {
    return NextResponse.json({ options: [] })
  }
}
