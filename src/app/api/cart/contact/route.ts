import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { medusaFetch } from "@/lib/medusa-server";

const CART_COOKIE = "cart_id";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { email, phone } = await req.json().catch(() => ({}));

    if (!email || typeof email !== "string") {
      return NextResponse.json({ message: "email required" }, { status: 400 });
    }

    const jar = await cookies();
    const cartId = jar.get(CART_COOKIE)?.value;
    if (!cartId) {
      return NextResponse.json({ message: "no active cart" }, { status: 400 });
    }

    // IMPORTANT: medusaFetch already adds "/store", so DO NOT prefix with "/store" here.
    // Load current cart to merge metadata safely
    const current = await medusaFetch<{ cart: any }>(`/carts/${cartId}`);

    const metadata = {
      ...(current.cart?.metadata || {}),
      ...(phone ? { phone } : {}),
    };

    // Update cart email (+ optional phone in metadata)
    const { cart } = await medusaFetch<{ cart: any }>(`/carts/${cartId}`, {
      method: "POST",
      body: JSON.stringify({ email, metadata }),
    });

    return NextResponse.json({ cart });
  } catch (e: any) {
    return NextResponse.json(
      { message: e?.message || "failed to set contact" },
      { status: 500 }
    );
  }
}
