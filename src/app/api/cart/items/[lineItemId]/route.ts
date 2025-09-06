import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { medusaFetch } from "@/lib/medusa-server";
import { CART_COOKIE_NAME } from "@/lib/env";

function json(data: any, cartId?: string) {
  const res = NextResponse.json(data);
  if (cartId) {
    // refresh cookie duration on change
    res.cookies.set(CART_COOKIE_NAME, cartId, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return res;
}

async function getCartId() {
  const jar = await cookies();
  return jar.get(CART_COOKIE_NAME)?.value;
}

export async function PATCH(req: Request, { params }: { params: { lineItemId: string } }) {
  const cartId = await getCartId();
  if (!cartId) return NextResponse.json({ error: "no cart" }, { status: 400 });

  const { quantity } = await req.json().catch(() => ({}));
  if (typeof quantity !== "number") {
    return NextResponse.json({ error: "quantity required" }, { status: 400 });
  }

  if (quantity <= 0) {
    await medusaFetch(`/carts/${cartId}/line-items/${params.lineItemId}`, { method: "DELETE" });
  } else {
    await medusaFetch(`/carts/${cartId}/line-items/${params.lineItemId}`, {
      method: "POST",
      body: JSON.stringify({ quantity }),
    });
  }

  const data = await medusaFetch(`/carts/${cartId}`, { cache: "no-store" });
  return json(data, cartId);
}

export async function DELETE(_: Request, { params }: { params: { lineItemId: string } }) {
  const cartId = await getCartId();
  if (!cartId) return NextResponse.json({ error: "no cart" }, { status: 400 });

  await medusaFetch(`/carts/${cartId}/line-items/${params.lineItemId}`, { method: "DELETE" });
  const data = await medusaFetch(`/carts/${cartId}`, { cache: "no-store" });
  return json(data, cartId);
}