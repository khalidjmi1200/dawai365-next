import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { medusaFetch } from "@/lib/medusa-server";
import { CART_COOKIE_NAME } from "@/lib/env";

export async function POST(req: Request) {
  const { code } = await req.json().catch(() => ({}));
  if (!code) return NextResponse.json({ message: "code required" }, { status: 400 });

  const jar = await cookies();
  const cartId = jar.get(CART_COOKIE_NAME)?.value;
  if (!cartId) return NextResponse.json({ message: "no cart" }, { status: 400 });

  await medusaFetch(`/carts/${cartId}/discounts`, {
    method: "POST",
    body: JSON.stringify({ code }),
  });

  const data = await medusaFetch(`/carts/${cartId}`, { cache: "no-store" });
  return NextResponse.json(data);
}

export async function DELETE() {
  const jar = await cookies();
  const cartId = jar.get(CART_COOKIE_NAME)?.value;
  if (!cartId) return NextResponse.json({ message: "no cart" }, { status: 400 });

  await medusaFetch(`/carts/${cartId}/discounts`, { method: "DELETE" });
  const data = await medusaFetch(`/carts/${cartId}`, { cache: "no-store" });
  return NextResponse.json(data);
}