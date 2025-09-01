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

    // If same_as_shipping is true, copy shipping -> billing
    if (body?.same_as_shipping) {
      const { cart: current } = await medusaFetch<{ cart: any }>(`/carts/${cartId}`);
      const shipping = current?.shipping_address;
      if (!shipping) {
        return NextResponse.json({ message: "no shipping address to copy" }, { status: 400 });
      }
      const { cart } = await medusaFetch<{ cart: any }>(`/carts/${cartId}`, {
        method: "POST",
        body: JSON.stringify({ billing_address: shipping }),
      });
      return NextResponse.json({ cart });
    }

    // Otherwise accept a UI-shaped or Medusa-shaped address
    const incoming = body?.address ?? body;
    const payload = incoming?.address_1 ? incoming : uiToMedusaAddress(incoming);

    if (!payload || !payload.address_1) {
      return NextResponse.json({ message: "invalid address" }, { status: 400 });
    }

    const { cart } = await medusaFetch<{ cart: any }>(`/carts/${cartId}`, {
      method: "POST",
      body: JSON.stringify({ billing_address: payload }),
    });

    return NextResponse.json({ cart });
  } catch (e: any) {
    return NextResponse.json(
      { message: e?.message || "failed to set billing address" },
      { status: 500 }
    );
  }
}
