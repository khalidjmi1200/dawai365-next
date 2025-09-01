// src/app/api/cart/payment-session/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  MEDUSA_STORE_URL,
  MEDUSA_PUBLISHABLE_KEY,
  MEDUSA_DEFAULT_PROVIDER_ID,
  CART_COOKIE_NAME,
} from "@/lib/env";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    if (!MEDUSA_STORE_URL || !MEDUSA_PUBLISHABLE_KEY) {
      return NextResponse.json({ message: "Missing Medusa env" }, { status: 500 });
    }
    const jar = await cookies();
    const cartId = jar.get(CART_COOKIE_NAME)?.value;
    if (!cartId) return NextResponse.json({ message: "No cart_id cookie" }, { status: 400 });

    const { provider_id }: { provider_id?: string } = await req.json().catch(() => ({}));
    const headers = {
      "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
      "content-type": "application/json",
    };

    // inspect cart
    const cartRes = await fetch(`${MEDUSA_STORE_URL}/carts/${encodeURIComponent(cartId)}`, {
      method: "GET",
      headers,
      cache: "no-store",
    });
    const cartText = await cartRes.text();
    if (!cartRes.ok) {
      return NextResponse.json(
        { message: `medusa error ${cartRes.status}`, details: cartText },
        { status: cartRes.status }
      );
    }
    const cart = safeJson(cartText)?.cart ?? safeJson(cartText);
    const sessions: any[] = Array.isArray(cart?.payment_sessions) ? cart.payment_sessions : [];

    // v2: nothing to select
    if (!sessions.length) {
      return NextResponse.json({ mode: "collection", selected: null }, { status: 200 });
    }

    // v1: choose a provider and select it
    const prefer =
      provider_id ||
      sessions.find((s: any) => ["pp_stripe", "stripe"].includes(String(s?.provider_id)))?.provider_id ||
      MEDUSA_DEFAULT_PROVIDER_ID ||
      sessions[0]?.provider_id;

    const selUrl = `${MEDUSA_STORE_URL}/carts/${encodeURIComponent(cartId)}/payment-session`;
    const sel = await fetch(selUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({ provider_id: prefer }),
    });
    const selBody = await sel.text();
    if (!sel.ok) {
      return NextResponse.json(
        { message: `medusa error ${sel.status}`, details: selBody },
        { status: sel.status }
      );
    }
    return new NextResponse(selBody, { status: 200, headers: { "content-type": "application/json" } });
  } catch (e: any) {
    return NextResponse.json({ message: e?.message || "Unexpected error" }, { status: 500 });
  }
}

function safeJson(text: string) { try { return JSON.parse(text); } catch { return null; } }
