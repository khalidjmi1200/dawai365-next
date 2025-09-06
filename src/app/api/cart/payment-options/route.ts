// src/app/api/cart/payment-options/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { medusaFetch } from "@/lib/medusa-server";

export async function GET() {
  try {
    const jar: any = (cookies as any)();
    const cartId: string | undefined =
      jar.get("cart_id")?.value ||
      jar.get("medusa_cart_id")?.value ||
      jar.get("__cart_id__")?.value;

    if (!cartId) {
      return NextResponse.json({ options: [] });
    }

    // Get cart to discover the region
    const cart = await medusaFetch<{ cart: { id: string; region_id: string } }>(
      `/carts/${cartId}?fields=id,region_id`
    );

    // Read region providers
    const region = await medusaFetch<{ region: { payment_providers?: { id: string }[] } }>(
      `/regions/${cart.cart.region_id}?fields=id,name,payment_providers.id`
    );

    const options = (region.region.payment_providers ?? []).map((p) => {
      const id = p.id;
      const label =
        id?.includes("system")
          ? "Cash on Delivery / Manual"
          : id?.includes("stripe")
          ? "Stripe"
          : id;
      return { id, label };
    });

    return NextResponse.json({ options });
  } catch {
    return NextResponse.json({ options: [] });
  }
}
