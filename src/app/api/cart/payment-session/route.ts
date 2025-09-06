// src/app/api/cart/ensure-payment-session/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { medusaFetch } from "@/lib/medusa-server";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const explicit = typeof body?.provider_id === "string" ? body.provider_id : undefined;

    const jar: any = (cookies as any)();
    const cartId: string | undefined =
      jar.get("cart_id")?.value ||
      jar.get("medusa_cart_id")?.value ||
      jar.get("__cart_id__")?.value;

    if (!cartId) return NextResponse.json({ ok: false, message: "No cart" }, { status: 400 });

    // Minimal cart check – must have shipping
    const { cart } = await medusaFetch<{ cart: { id: string; region_id: string; shipping_methods?: any[] } }>(
      `/carts/${cartId}?fields=id,region_id,shipping_methods.*`
    );
    if (!cart?.shipping_methods?.length) {
      return NextResponse.json({ ok: false, message: "Select a shipping option before payment." }, { status: 400 });
    }

    // Pick provider
    let provider_id = explicit;
    if (!provider_id) {
      const { region } = await medusaFetch<{ region: { payment_providers?: { id: string }[] } }>(
        `/regions/${cart.region_id}?fields=id,name,payment_providers.id`
      );
      const providers = region?.payment_providers ?? [];
      provider_id =
        providers.find((p) => p.id?.includes("system"))?.id ||
        providers.find((p) => p.id)?.id;
      if (!provider_id) {
        return NextResponse.json({ ok: false, message: "No payment methods available for this region." }, { status: 400 });
      }
    }

    // Create sessions + select provider
    await medusaFetch(`/carts/${cartId}/payment-sessions`, { method: "POST", body: JSON.stringify({}) });
    await medusaFetch(`/carts/${cartId}/payment-session`, {
      method: "POST",
      body: JSON.stringify({ provider_id }),
    });

    return NextResponse.json({ ok: true, provider_id });
  } catch (err: any) {
    return NextResponse.json({ ok: false, message: err?.message || "Failed to ensure payment session" }, { status: 400 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, route: "/api/cart/ensure-payment-session" });
}
