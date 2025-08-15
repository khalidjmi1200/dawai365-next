import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { medusaFetch } from "@/lib/medusa-server";

const CART_COOKIE = "cart_id";

export async function POST() {
  const jar = await cookies();
  const existing = jar.get(CART_COOKIE)?.value;
  if (existing) return NextResponse.json({ cart_id: existing });

  // Pick a region
  const { regions } = await medusaFetch<{ regions: { id: string }[] }>("/regions");
  const regionId = regions?.[0]?.id;
  if (!regionId) return NextResponse.json({ error: "No region available" }, { status: 500 });

  const { cart } = await medusaFetch<{ cart: { id: string } }>("/carts", {
    method: "POST",
    body: JSON.stringify({ region_id: regionId }),
  });

  const res = NextResponse.json({ cart_id: cart.id });
  res.cookies.set(CART_COOKIE, cart.id, {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
