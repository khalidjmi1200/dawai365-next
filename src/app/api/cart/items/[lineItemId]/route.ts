// src/app/api/cart/items/[lineItemId]/route.ts
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { medusaFetch } from "@/lib/medusa-server"; // keep your path

const CART_COOKIE = "cart_id";

async function ensureCartIfMissing() {
  const jar = await cookies();
  let cartId = jar.get(CART_COOKIE)?.value;
  let created = false;

  if (!cartId) {
    // Choose a region (adjust to your store’s default if needed)
    const { regions } = await medusaFetch<{ regions: { id: string }[] }>("/regions");
    const regionId = regions?.[0]?.id;
    if (!regionId) return { cartId: null, created };

    const { cart } = await medusaFetch<{ cart: { id: string } }>("/carts", {
      method: "POST",
      body: JSON.stringify({ region_id: regionId }),
    });

    cartId = cart.id;
    created = true;
  }

  return { cartId, created };
}

function withCartCookie(res: NextResponse, cartId: string | null, created: boolean) {
  if (created && cartId) {
    res.cookies.set(CART_COOKIE, cartId, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });
  }
  return res;
}

// PATCH /api/cart/items/:lineItemId  → update quantity
export async function PATCH(req: Request, { params }: { params: { lineItemId: string } }) {
  const { cartId, created } = await ensureCartIfMissing();
  if (!cartId) return NextResponse.json({ error: "No region available" }, { status: 500 });

  const { quantity } = await req.json();
  const q = Number(quantity);
  if (!Number.isInteger(q) || q < 1) {
    return NextResponse.json({ error: "quantity must be an integer >= 1" }, { status: 400 });
  }

  // If the cart was just (re)created there is nothing to update; just return fresh empty cart
  if (created) {
    const { cart } = await medusaFetch<{ cart: any }>(`/carts/${cartId}`, { cache: "no-store" });
    return withCartCookie(NextResponse.json({ cart }), cartId, created);
  }

  // Medusa updates line items via POST to the line-item endpoint
  await medusaFetch(`/carts/${cartId}/line-items/${params.lineItemId}`, {
    method: "POST",
    body: JSON.stringify({ quantity: q }),
  });

  const { cart } = await medusaFetch<{ cart: any }>(`/carts/${cartId}`, { cache: "no-store" });
  return withCartCookie(NextResponse.json({ cart }), cartId, created);
}

// DELETE /api/cart/items/:lineItemId → remove item
export async function DELETE(_: Request, { params }: { params: { lineItemId: string } }) {
  const { cartId, created } = await ensureCartIfMissing();
  if (!cartId) return NextResponse.json({ error: "No region available" }, { status: 500 });

  // If we just created a new cart, there is nothing to delete; just return fresh cart
  if (!created) {
    await medusaFetch(`/carts/${cartId}/line-items/${params.lineItemId}`, { method: "DELETE" });
  }

  const { cart } = await medusaFetch<{ cart: any }>(`/carts/${cartId}`, { cache: "no-store" });
  return withCartCookie(NextResponse.json({ cart }), cartId, created);
}
