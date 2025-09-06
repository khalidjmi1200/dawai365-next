// src/app/api/cart/items/[lineItemId]/route.ts
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { medusaFetch } from "@/lib/medusa-server";
import { CART_COOKIE_NAME } from "@/lib/env";

const SAFE_FIELDS = [
  "id","email","currency_code",
  "region.id","region.name","region.currency_code",
  "shipping_address.*","billing_address.*","shipping_methods.*",
  "items.id","items.title","items.thumbnail","items.quantity","items.variant_id","items.unit_price",
  "subtotal","shipping_total","tax_total","discount_total","total",
] as const;

function fieldsParam(fs: readonly string[]) { return `fields=${encodeURIComponent(fs.join(","))}` }

async function fetchCartSnapshot(cartId: string) {
  const data = await medusaFetch<any>(`/carts/${cartId}?${fieldsParam(SAFE_FIELDS)}`, { cache: "no-store" });
  return (data?.cart ?? data);
}

export async function PATCH(req: Request, { params }: { params: { lineItemId: string } }) {
  const tag = "[api/cart/items/:id PATCH]";
  const jar = await cookies();
  const cartId = jar.get(CART_COOKIE_NAME)?.value;
  const lineItemId = params.lineItemId;

  if (!cartId) return NextResponse.json({ message: "no cart" }, { status: 400 });

  try {
    const body = await req.json().catch(() => ({}));
    const quantity = Number(body?.quantity);
    if (!Number.isFinite(quantity) || quantity < 0) {
      return NextResponse.json({ message: "quantity must be a non-negative number" }, { status: 400 });
    }

    if (quantity === 0) {
      await medusaFetch(`/carts/${cartId}/line-items/${lineItemId}`, { method: "DELETE" });
    } else {
      await medusaFetch(`/carts/${cartId}/line-items/${lineItemId}`, {
        method: "POST",
        body: JSON.stringify({ quantity: Math.floor(quantity) }),
      });
    }

    const cart = await fetchCartSnapshot(cartId);
    const res = NextResponse.json({ cart, cart_id: cartId });
    res.cookies.set(CART_COOKIE_NAME, cartId, { path: "/", httpOnly: true, sameSite: "lax", maxAge: 60*60*24*30 });
    return res;
  } catch (err: any) {
    console.error(tag, { cartId, lineItemId, err: err?.message || String(err) });
    return NextResponse.json({ message: err?.message || "failed to update item" }, { status: 400 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { lineItemId: string } }) {
  const tag = "[api/cart/items/:id DELETE]";
  const jar = await cookies();
  const cartId = jar.get(CART_COOKIE_NAME)?.value;
  const lineItemId = params.lineItemId;

  if (!cartId) return NextResponse.json({ message: "no cart" }, { status: 400 });

  try {
    await medusaFetch(`/carts/${cartId}/line-items/${lineItemId}`, { method: "DELETE" });

    const cart = await fetchCartSnapshot(cartId);
    const res = NextResponse.json({ cart, cart_id: cartId });
    res.cookies.set(CART_COOKIE_NAME, cartId, { path: "/", httpOnly: true, sameSite: "lax", maxAge: 60*60*24*30 });
    return res;
  } catch (err: any) {
    console.error(tag, { cartId, lineItemId, err: err?.message || String(err) });
    return NextResponse.json({ message: err?.message || "failed to remove item" }, { status: 400 });
  }
}
