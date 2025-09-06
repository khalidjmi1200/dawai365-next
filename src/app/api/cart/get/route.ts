// src/app/api/cart/get/route.ts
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

    if (!cartId) return NextResponse.json({ cart: null });

    // ⚠️ No 'payment_sessions.*' here. If you need sessions for UI, read them through payment_collection.*
    const { cart } = await medusaFetch<{
      cart: {
        id: string;
        email?: string | null;
        region_id: string;
        currency_code: string;
        subtotal?: number | null;
        total?: number | null;
        shipping_total?: number | null;
        tax_total?: number | null;
        shipping_methods?: any[];
        payment_collection?: {
          id: string;
          payment_sessions?: any[]; // included only if you add the fields below
        };
      };
    }>(
      `/carts/${cartId}` +
        `?fields=` +
        [
          "id",
          "email",
          "region_id",
          "currency_code",
          "subtotal",
          "total",
          "shipping_total",
          "tax_total",
          "shipping_methods.*",
          // If you want to surface sessions in UI, uncomment the two lines below:
          // "payment_collection.id",
          // "payment_collection.payment_sessions.*",
        ].join(",")
    );

    return NextResponse.json({ cart });
  } catch (e: any) {
    return NextResponse.json({ cart: null, error: e?.message || String(e) }, { status: 500 });
  }
}
