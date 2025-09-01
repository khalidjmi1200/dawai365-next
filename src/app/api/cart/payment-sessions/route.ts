// src/app/api/cart/payment-sessions/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  MEDUSA_STORE_URL,
  MEDUSA_PUBLISHABLE_KEY,
  CART_COOKIE_NAME,
  MEDUSA_DEFAULT_PROVIDER_ID,
} from "@/lib/env";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    if (!MEDUSA_STORE_URL || !MEDUSA_PUBLISHABLE_KEY) {
      console.error("[payment-sessions] Missing Medusa env");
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

    // Try v1 (old cart sessions)
    const v1Url = `${MEDUSA_STORE_URL}/carts/${encodeURIComponent(cartId)}/payment-sessions`;
    console.log("[payment-sessions] try v1 → POST %s", v1Url);
    const v1Res = await fetch(v1Url, { method: "POST", headers, cache: "no-store" });
    const v1Text = await v1Res.text();
    console.log("[payment-sessions] v1 ← %d %s", v1Res.status, v1Text.slice(0, 400));
    if (v1Res.ok) return NextResponse.json({ mode: "cart", result: safeJson(v1Text) });

    if (v1Res.status !== 404) {
      return NextResponse.json(
        { mode: "cart", message: `medusa error ${v1Res.status}`, details: v1Text },
        { status: v1Res.status }
      );
    }

    // v2 (payment collections)
    const pcRes = await fetch(`${MEDUSA_STORE_URL}/payment-collections`, {
      method: "POST",
      headers,
      body: JSON.stringify({ cart_id: cartId }),
      cache: "no-store",
    });
    const pcText = await pcRes.text();
    console.log("[payment-sessions] v2 create ← %d %s", pcRes.status, pcText.slice(0, 400));
    if (!pcRes.ok) {
      return NextResponse.json(
        { mode: "collection", message: `medusa error ${pcRes.status}`, details: pcText },
        { status: pcRes.status }
      );
    }

    const pcJson = safeJson(pcText);
    const paymentCollectionId = pcJson?.payment_collection?.id ?? pcJson?.id;
    if (!paymentCollectionId) {
      return NextResponse.json(
        { mode: "collection", message: "Payment collection created but no id returned" },
        { status: 500 }
      );
    }

    const chosenProvider = provider_id || MEDUSA_DEFAULT_PROVIDER_ID || "pp_system_default";
    console.log("[payment-sessions] v2 provider: %s", chosenProvider);

    const initRes = await fetch(
      `${MEDUSA_STORE_URL}/payment-collections/${paymentCollectionId}/payment-sessions`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({ provider_id: chosenProvider }),
        cache: "no-store",
      }
    );
    const initText = await initRes.text();
    console.log("[payment-sessions] v2 init ← %d %s", initRes.status, initText.slice(0, 400));
    if (!initRes.ok) {
      return NextResponse.json(
        { mode: "collection", message: `medusa error ${initRes.status}`, details: initText },
        { status: initRes.status }
      );
    }

    return NextResponse.json({
      mode: "collection",
      payment_collection_id: paymentCollectionId,
      provider_id: chosenProvider,
      result: safeJson(initText),
    });
  } catch (e: any) {
    console.error("[payment-sessions] Exception:", e);
    return NextResponse.json({ message: e?.message || "Unexpected error" }, { status: 500 });
  }
}

function safeJson(text: string) { try { return JSON.parse(text); } catch { return null; } }
