// src/app/api/cart/shipping-address/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { medusaFetch } from "@/lib/medusa-server";
import { CART_COOKIE_NAME } from "@/lib/env";
import { getCart, pickAllowedCountry } from "@/api/cart/_helpers";

export async function POST(req: Request) {
  const jar = await cookies();
  const cartId = jar.get(CART_COOKIE_NAME)?.value;
  if (!cartId) return NextResponse.json({ message: "no cart" }, { status: 400 });

  const body = (await req.json().catch(() => ({}))) || {};
  const cart = await getCart(cartId);
  const allowed = pickAllowedCountry(cart, body.country_code);
  if (!allowed) return NextResponse.json({ message: "region has no countries" }, { status: 400 });

  const shipping_address = { ...body, country_code: allowed };
  const data = await medusaFetch(`/carts/${cartId}`, {
    method: "POST",
    body: JSON.stringify({ shipping_address }),
  });

  return NextResponse.json({ ...data, applied_country_code: allowed });
}
