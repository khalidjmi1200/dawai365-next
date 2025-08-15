// src/app/api/cart/get/route.ts
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { medusaFetch } from "@/lib/medusa-server";

const CART_COOKIE = "cart_id";

export async function GET() {
  const jar = await cookies();
  const cartId = jar.get(CART_COOKIE)?.value;

  if (!cartId) {
    // create a new empty cart for the session so the app remains consistent
    const { regions } = await medusaFetch<{ regions: { id: string }[] }>("/regions");
    const regionId = regions?.[0]?.id;
    if (!regionId) return NextResponse.json({ cart: null });

    const { cart } = await medusaFetch<{ cart: { id: string } }>("/carts", {
      method: "POST",
      body: JSON.stringify({ region_id: regionId }),
    });

    const res = NextResponse.json({ cart: null }); // keep UI logic simple; we’ll hydrate on next mutation
    res.cookies.set(CART_COOKIE, cart.id, {
      httpOnly: true, path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  }

  try {
    const { cart } = await medusaFetch<{ cart: any }>(`/carts/${cartId}`, { cache: "no-store" });
    return NextResponse.json({ cart });
  } catch (e: any) {
    // if this ID is invalid on Medusa (e.g., 404), re-init the cookie quietly
    try {
      const { regions } = await medusaFetch<{ regions: { id: string }[] }>("/regions");
      const regionId = regions?.[0]?.id;
      if (regionId) {
        const { cart } = await medusaFetch<{ cart: { id: string } }>("/carts", {
          method: "POST",
          body: JSON.stringify({ region_id: regionId }),
        });
        const res = NextResponse.json({ cart: null });
        res.cookies.set(CART_COOKIE, cart.id, {
          httpOnly: true, path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 30,
        });
        return res;
      }
    } catch {}
    return NextResponse.json({ cart: null });
  }
}
