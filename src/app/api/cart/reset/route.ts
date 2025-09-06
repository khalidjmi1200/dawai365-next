import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { medusaFetch } from "@/lib/medusa-server";
import { CART_COOKIE_NAME } from "@/lib/env";

export async function POST() {
  const jar = await cookies();

  // Pick first region (or adjust to your store's default)
  const { regions } = await medusaFetch<{ regions: { id: string }[] }>("/regions");
  const regionId = regions?.[0]?.id;
  if (!regionId) return NextResponse.json({ message: "no region" }, { status: 500 });

  const { cart } = await medusaFetch<{ cart: { id: string } }>("/carts", {
    method: "POST",
    body: JSON.stringify({ region_id: regionId }),
  });

  const res = NextResponse.json({ cart_id: cart.id });
  res.cookies.set(CART_COOKIE_NAME, cart.id, {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}