// src/app/api/cart/place-order/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { MEDUSA_STORE_URL, MEDUSA_PUBLISHABLE_KEY, CART_COOKIE_NAME } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    if (!MEDUSA_STORE_URL || !MEDUSA_PUBLISHABLE_KEY) {
      return NextResponse.json({ message: "Missing Medusa env" }, { status: 500 });
    }
    const jar = await cookies();
    const cartId = jar.get(CART_COOKIE_NAME)?.value;
    if (!cartId) return NextResponse.json({ message: "No cart_id cookie" }, { status: 400 });

    const headers = {
      "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
      "content-type": "application/json",
    };

    const url = `${MEDUSA_STORE_URL}/carts/${encodeURIComponent(cartId)}/complete`;
    console.log("[place-order] → POST %s", url);

    const res = await fetch(url, { method: "POST", headers, cache: "no-store" });
    const text = await res.text();
    console.log("[place-order] ← %d %s", res.status, text.slice(0, 400));

    if (!res.ok) {
      return NextResponse.json(
        { message: `medusa error ${res.status}`, details: text },
        { status: res.status }
      );
    }

    return new NextResponse(text, { status: 200, headers: { "content-type": "application/json" } });
  } catch (e: any) {
    console.error("[place-order] Exception:", e);
    return NextResponse.json({ message: e?.message || "Unexpected error" }, { status: 500 });
  }
}
