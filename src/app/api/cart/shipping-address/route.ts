import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { medusaFetch } from "@/lib/medusa-server";
import { uiToMedusaAddress } from "@/lib/checkout";

const CART_COOKIE = "cart_id";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const jar = await cookies();
    const cartId = jar.get(CART_COOKIE)?.value;
    if (!cartId) {
      return NextResponse.json({ message: "no active cart" }, { status: 400 });
    }

    // Accept either UI-shaped address under `address` or a Medusa-shaped object
    const incoming = body?.address ?? body;
    const payload = incoming?.address_1 ? incoming : uiToMedusaAddress(incoming);

    if (!payload || !payload.address_1) {
      return NextResponse.json({ message: "invalid address" }, { status: 400 });
    }

    // NOTE: Do NOT prefix with /store because medusaFetch already targets the Store API base
    const { cart } = await medusaFetch<{ cart: any }>(`/carts/${cartId}`, {
      method: "POST",
      body: JSON.stringify({ shipping_address: payload }),
    });

    return NextResponse.json({ cart });
  } catch (e: any) {
    return NextResponse.json(
      { message: e?.message || "failed to set shipping address" },
      { status: 500 }
    );
  }
}
