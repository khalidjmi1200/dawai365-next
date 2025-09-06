// src/app/api/cart/items/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { medusaFetch } from "@/lib/medusa-server";
import { CART_COOKIE_NAME } from "@/lib/env";

async function getCookieCartId() {
  const jar = await cookies();
  return jar.get(CART_COOKIE_NAME)?.value || null;
}

function withCartCookie(res: NextResponse, cartId: string) {
  res.cookies.set(CART_COOKIE_NAME, cartId, {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}

async function createCart(preferredRegionId?: string) {
  let regionId = preferredRegionId;
  if (!regionId) {
    const { regions } = await medusaFetch<{ regions: { id: string }[] }>("/regions");
    regionId = regions?.[0]?.id;
  }
  const { cart } = await medusaFetch<{ cart: { id: string } }>("/carts", {
    method: "POST",
    body: JSON.stringify({ region_id: regionId }),
  });
  return cart;
}

async function fetchCart(cartId: string) {
  return (await medusaFetch(`/carts/${cartId}`, { cache: "no-store" })) as any;
}

export async function POST(req: Request) {
  const { variant_id, quantity = 1, metadata } = await req.json().catch(() => ({}));
  if (!variant_id) {
    return NextResponse.json({ error: "variant_id required" }, { status: 400 });
  }
  if (Number.isNaN(quantity) || quantity <= 0) {
    return NextResponse.json({ error: "quantity must be > 0" }, { status: 400 });
  }

  let cartId = await getCookieCartId();

  // Ensure we have an active cart id (create if missing)
  if (!cartId) {
    const cart = await createCart();
    cartId = cart.id;
  }

  // Try to add the line item
  try {
    await medusaFetch(`/carts/${cartId}/line-items`, {
      method: "POST",
      body: JSON.stringify({ variant_id, quantity, metadata }),
    });
  } catch (e: any) {
    const msg = String(e?.message || "");
    const looksCompleted =
      msg.includes("already completed") ||
      msg.includes("invalid_data") ||
      msg.includes("/line-items failed: 400");

    if (!looksCompleted) {
      // some other error
      return NextResponse.json({ error: msg }, { status: 500 });
    }

    // cart is completed → create a fresh cart (try to keep region)
    let regionId: string | undefined;
    try {
      const old = await fetchCart(cartId);
      regionId = old?.cart?.region_id || old?.cart?.region?.id;
    } catch {
      // ignore
    }
    const fresh = await createCart(regionId);

    // retry add on the fresh cart
    await medusaFetch(`/carts/${fresh.id}/line-items`, {
      method: "POST",
      body: JSON.stringify({ variant_id, quantity, metadata }),
    });

    // return fresh cart snapshot
    const data = await fetchCart(fresh.id);
    return withCartCookie(NextResponse.json(data), fresh.id);
  }

  // success on first try → return updated cart
  const data = await fetchCart(cartId);
  return withCartCookie(NextResponse.json(data), cartId);
}
