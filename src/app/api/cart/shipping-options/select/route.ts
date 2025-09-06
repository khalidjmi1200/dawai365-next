// src/app/api/cart/shipping-options/select/route.ts
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { medusaFetch } from "@/lib/medusa-server";
import { CART_COOKIE_NAME } from "@/lib/env";

export async function POST(req: Request) {
  const tag = "[api/cart/shipping-options/select POST]";
  const jar = await cookies();
  const cartId = jar.get(CART_COOKIE_NAME)?.value;
  if (!cartId) return NextResponse.json({ message: "no cart" }, { status: 400 });

  try {
    const body = await req.json().catch(() => ({}));
    const option_id = (body?.option_id || "").toString().trim();
    if (!option_id) return NextResponse.json({ message: "option_id required" }, { status: 400 });

    await medusaFetch(`/carts/${cartId}/shipping-methods`, {
      method: "POST",
      body: JSON.stringify({ option_id }),
    });

    return NextResponse.json({ ok: true, cart_id: cartId });
  } catch (err: any) {
    console.error(tag, { cartId, err: err?.message || String(err) });
    return NextResponse.json({ message: err?.message || "could not select shipping" }, { status: 400 });
  }
}
