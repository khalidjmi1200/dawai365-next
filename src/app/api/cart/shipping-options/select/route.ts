import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { medusaFetch } from "@/lib/medusa-server";
import { CART_COOKIE_NAME } from "@/lib/env";

export async function POST(req: Request) {
  const { option_id } = await req.json().catch(() => ({}));
  if (!option_id) return NextResponse.json({ message: "option_id required" }, { status: 400 });

  const jar = await cookies();
  const cartId = jar.get(CART_COOKIE_NAME)?.value;
  if (!cartId) return NextResponse.json({ message: "no cart" }, { status: 400 });

  // Medusa: POST /store/carts/:id/shipping-methods { option_id }
  await medusaFetch(`/carts/${cartId}/shipping-methods`, {
    method: "POST",
    body: JSON.stringify({ option_id }),
  });

  const data = await medusaFetch(`/carts/${cartId}`, { cache: "no-store" });
  return NextResponse.json(data);
}
