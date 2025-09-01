// src/app/api/cart/shipping-method/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  MEDUSA_STORE_URL,
  MEDUSA_PUBLISHABLE_KEY,
  CART_COOKIE_NAME,
} from "@/lib/env";

export async function POST(req: Request) {
  const tag = "[api/cart/shipping-method]";
  try {
    if (!MEDUSA_STORE_URL || !MEDUSA_PUBLISHABLE_KEY) {
      console.error(tag, "Missing env", {
        MEDUSA_STORE_URL,
        hasKey: !!MEDUSA_PUBLISHABLE_KEY,
      });
      return NextResponse.json({ message: "Missing Medusa env" }, { status: 500 });
    }

    const body = await req.json().catch(() => ({}));
    const { option_id, data } = body || {};
    if (!option_id) {
      console.warn(tag, "Missing option_id");
      return NextResponse.json({ message: "Missing option_id" }, { status: 400 });
    }

    const jar = await cookies();
    const cartId = jar.get(CART_COOKIE_NAME)?.value;
    if (!cartId) {
      console.warn(tag, "No cart_id cookie");
      return NextResponse.json({ message: "No cart_id cookie" }, { status: 400 });
    }

    const target = `${MEDUSA_STORE_URL}/carts/${encodeURIComponent(
      cartId
    )}/shipping-methods`;
    console.log(tag, "POST", target, { option_id });

    const res = await fetch(target, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({ option_id, data: data || {} }),
    });

    const text = await res.text();
    console.log(tag, "Medusa status", res.status, "body:", text.slice(0, 300));

    if (!res.ok) {
      return NextResponse.json(
        { message: `medusa error ${res.status}`, details: text },
        { status: res.status }
      );
    }

    return new NextResponse(text, {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  } catch (e: any) {
    console.error(tag, "Error:", e);
    return NextResponse.json(
      { message: e?.message || "Unexpected error" },
      { status: 500 }
    );
  }
}
