// src/app/api/cart/shipping-options/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  MEDUSA_STORE_URL,
  MEDUSA_PUBLISHABLE_KEY,
  CART_COOKIE_NAME,
} from "@/lib/env"; // ← keep this path consistent with your env file

export async function GET(req: Request) {
  const tag = "[api/cart/shipping-options]";
  try {
    if (!MEDUSA_STORE_URL || !MEDUSA_PUBLISHABLE_KEY) {
      console.error(tag, "Missing env", {
        MEDUSA_STORE_URL,
        hasKey: !!MEDUSA_PUBLISHABLE_KEY,
      });
      return NextResponse.json({ message: "Missing Medusa env" }, { status: 500 });
    }

    const url = new URL(req.url);
    const fromQuery = url.searchParams.get("cart_id") || "";
    const jar = await cookies();
    const fromCookie = jar.get(CART_COOKIE_NAME)?.value || "";
    const cartId = fromQuery || fromCookie;

    if (!cartId) {
      console.warn(tag, "No cart_id present (cookie or query)");
      return NextResponse.json({ message: "No cart_id (cookie or query)" }, { status: 400 });
    }

    const target = `${MEDUSA_STORE_URL}/shipping-options?cart_id=${encodeURIComponent(cartId)}`;
    console.log(tag, "GET", target);

    const res = await fetch(target, {
      method: "GET",
      headers: { "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY },
      cache: "no-store",
    });

    const text = await res.text();
    console.log(tag, "Medusa status", res.status, "body:", text.slice(0, 300));

    if (!res.ok) {
      return NextResponse.json(
        { message: `medusa error ${res.status}`, details: text },
        { status: res.status }
      );
    }

    let json: any = {};
    try {
      json = JSON.parse(text);
    } catch (e) {
      console.error(tag, "Failed to parse JSON:", e);
      return NextResponse.json({ message: "Invalid JSON from Medusa" }, { status: 502 });
    }

    const mapped =
      (json?.shipping_options || []).map((o: any) => ({
        id: o.id,
        name: o.name,
        // prefer amount if present; otherwise calculated amount; otherwise null
        amount:
          typeof o.amount === "number"
            ? o.amount
            : o?.calculated_price?.calculated_amount ?? null,
        price_type: o.price_type,
        provider_id: o.provider_id,
      })) || [];

    console.log(tag, "Returning options:", mapped.length);
    return NextResponse.json({ options: mapped }, { status: 200 });
  } catch (e: any) {
    console.error(tag, "Error:", e);
    return NextResponse.json(
      { message: e?.message || "Unexpected error" },
      { status: 500 }
    );
  }
}
