import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  MEDUSA_STORE_URL,
  MEDUSA_PUBLISHABLE_KEY,
  CART_COOKIE_NAME,
} from "@/lib/env";

export const dynamic = "force-dynamic";

function labelFor(id: string) {
  const map: Record<string, string> = {
    pp_system_default: "Cash on Delivery",
    stripe: "Card (Visa/Mastercard)",
    pp_stripe: "Card (Visa/Mastercard)",
  };
  return map[id] || id;
}

function parseListFromEnv(): string[] {
  const fromPublic = (process.env.NEXT_PUBLIC_PAYMENT_CHOICES || "").trim();
  const fromServer = (process.env.PAYMENT_CHOICES || "").trim();
  const raw = fromPublic || fromServer || "pp_system_default"; // sensible default
  return raw.split(",").map((s) => s.trim()).filter(Boolean);
}

function safeJson<T = any>(txt: string): T | null {
  try { return JSON.parse(txt) as T; } catch { return null; }
}

export async function GET() {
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

    // Try v1 first: create/list sessions on the cart
    const v1Url = `${MEDUSA_STORE_URL}/carts/${encodeURIComponent(cartId)}/payment-sessions`;
    const v1 = await fetch(v1Url, { method: "POST", headers, cache: "no-store" });
    if (v1.ok) {
      // fetch the cart and list sessions
      const cartRes = await fetch(`${MEDUSA_STORE_URL}/carts/${encodeURIComponent(cartId)}`, {
        method: "GET",
        headers,
        cache: "no-store",
      });
      const cartText = await cartRes.text();
      if (!cartRes.ok) return NextResponse.json({ message: `medusa error ${cartRes.status}`, details: cartText }, { status: cartRes.status });
      const cart = safeJson<any>(cartText)?.cart ?? safeJson<any>(cartText);
      const sessions: any[] = Array.isArray(cart?.payment_sessions) ? cart.payment_sessions : [];
      const options = sessions.map((s) => ({ id: s.provider_id, label: labelFor(String(s.provider_id)) }));
      return NextResponse.json({ mode: "cart", options });
    }
    if (v1.status !== 404) {
      const body = await v1.text();
      return NextResponse.json({ mode: "cart", message: `medusa error ${v1.status}`, details: body }, { status: v1.status });
    }

    // v2: no public “list providers” endpoint, so rely on env list
    const ids = parseListFromEnv();
    const options = ids.map((id) => ({ id, label: labelFor(id) }));
    return NextResponse.json({ mode: "collection", options });
  } catch (e: any) {
    return NextResponse.json({ message: e?.message || "Unexpected error" }, { status: 500 });
  }
}
