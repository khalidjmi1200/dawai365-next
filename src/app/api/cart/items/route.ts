// src/app/api/cart/items/route.ts
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { medusaFetch } from "@/lib/medusa-server"; // adjust path if different

const CART_COOKIE = "cart_id";

export async function POST(req: Request) {
  const { variant_id, quantity } = await req.json();
  if (!variant_id || !quantity) {
    return NextResponse.json(
      { error: "variant_id and quantity required" },
      { status: 400 }
    );
  }

  const jar = await cookies();
  let cartId = jar.get(CART_COOKIE)?.value;
  let createdNewCart = false;

  // Ensure a cart (self-heal if cookie was deleted)
  if (!cartId) {
    // pick a region (tune to your store’s default if needed)
    const { regions } = await medusaFetch<{ regions: { id: string }[] }>("/regions");
    const regionId = regions?.[0]?.id;
    if (!regionId) {
      return NextResponse.json({ error: "No region available" }, { status: 500 });
    }

    const { cart } = await medusaFetch<{ cart: { id: string } }>("/carts", {
      method: "POST",
      body: JSON.stringify({ region_id: regionId }),
    });

    cartId = cart.id;
    createdNewCart = true;
  }

  // Add line item
  await medusaFetch(`/carts/${cartId}/line-items`, {
    method: "POST",
    body: JSON.stringify({ variant_id, quantity }),
  });

  // Return a fresh cart snapshot (no caching)
  const { cart } = await medusaFetch<{ cart: any }>(`/carts/${cartId}`, {
    cache: "no-store",
  });

  const res = NextResponse.json({ cart });

  // If we created a new cart, persist cookie on THIS response
  if (createdNewCart && cartId) {
    res.cookies.set(CART_COOKIE, cartId, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });
  }

  return res;
}
