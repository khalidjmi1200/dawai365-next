import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { medusaFetch } from "@/lib/medusa-server";
import { CART_COOKIE_NAME } from "@/lib/env";

async function getCart(cartId: string) {
  const data = await medusaFetch<any>(`/carts/${cartId}`, { cache: "no-store" });
  return data?.cart ?? data;
}

export async function POST(req: Request) {
  const { provider_id } = await req.json().catch(() => ({}));
  if (!provider_id) return NextResponse.json({ message: "provider_id required" }, { status: 400 });

  const jar = await cookies();
  const cartId = jar.get(CART_COOKIE_NAME)?.value;
  if (!cartId) return NextResponse.json({ message: "no cart" }, { status: 400 });

  async function tryInit() {
    return await medusaFetch(`/carts/${cartId}/payment-sessions`, {
      method: "POST",
      body: JSON.stringify({ provider_id }),
    });
  }

  try {
    await tryInit();
  } catch (e: any) {
    const msg = String(e?.message || "");
    const needsCollection = msg.includes("Payment collection");

    if (!needsCollection) {
      return NextResponse.json({ message: msg || "failed to init payment session" }, { status: 500 });
    }

    // v2 path: create payment collection then retry
    const pc = await medusaFetch<any>(`/payment-collections`, {
      method: "POST",
      body: JSON.stringify({ cart_id: cartId }),
    });

    // Some setups require creating a session on the collection explicitly
    try {
      const collectionId = pc?.payment_collection?.id || pc?.id;
      if (collectionId) {
        await medusaFetch(`/payment-collections/${collectionId}/sessions`, {
          method: "POST",
          body: JSON.stringify({ provider_id }),
        });
      }
    } catch { /* ignore; we'll still try cart-based init */ }

    await tryInit();
  }

  const cart = await getCart(cartId);
  return NextResponse.json({ cart });
}
