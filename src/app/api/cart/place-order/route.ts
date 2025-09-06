// src/app/api/cart/place-order/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { medusaFetch } from "@/lib/medusa-server";

async function ensureAndSelect(cartId: string, preferred?: string) {
  await medusaFetch(`/carts/${cartId}/payment-sessions`, { method: "POST", body: JSON.stringify({}) });

  let provider_id = preferred;
  if (!provider_id) {
    const { cart } = await medusaFetch<{ cart: { region_id: string } }>(
      `/carts/${cartId}?fields=id,region_id`
    );
    const { region } = await medusaFetch<{ region: { payment_providers?: { id: string }[] } }>(
      `/regions/${cart.region_id}?fields=id,name,payment_providers.id`
    );
    const list = region?.payment_providers ?? [];
    provider_id =
      list.find((p) => p.id?.includes("system"))?.id ||
      list.find((p) => p.id)?.id;
    if (!provider_id) throw new Error("No payment providers configured for region");
  }

  await medusaFetch(`/carts/${cartId}/payment-session`, {
    method: "POST",
    body: JSON.stringify({ provider_id }),
  });
}

export async function POST() {
  try {
    const jar: any = (cookies as any)();
    const cartId: string | undefined =
      jar.get("cart_id")?.value ||
      jar.get("medusa_cart_id")?.value ||
      jar.get("__cart_id__")?.value;

    if (!cartId) return NextResponse.json({ message: "No cart" }, { status: 400 });

    const { cart } = await medusaFetch<{ cart: { id: string; region_id: string; shipping_methods?: any[] } }>(
      `/carts/${cartId}?fields=id,region_id,shipping_methods.*`
    );
    if (!cart?.shipping_methods?.length) {
      return NextResponse.json({ message: "Select a shipping option before placing order" }, { status: 400 });
    }

    await ensureAndSelect(cartId);

    const completed = await medusaFetch<any>(`/carts/${cartId}/complete`, {
      method: "POST",
      body: JSON.stringify({}),
    });

    const order =
      completed?.order ??
      (completed?.data?.type === "order" ? completed?.data : undefined) ??
      completed;

    if (!order?.id) {
      return NextResponse.json({ message: "Payment requires action", data: completed }, { status: 202 });
    }

    return NextResponse.json({ order });
  } catch (err: any) {
    return NextResponse.json(
      { message: "Failed to place order", details: err?.message || String(err) },
      { status: 500 }
    );
  }
}
