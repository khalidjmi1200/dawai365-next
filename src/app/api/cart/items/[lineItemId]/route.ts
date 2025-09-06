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

function fieldsParam(fs: readonly string[]) {
  return `fields=${encodeURIComponent(fs.join(","))}`;
}

async function fetchCartSnapshot(cartId: string) {
  const data = await medusaFetch<any>(`/carts/${cartId}?${fieldsParam(SAFE_FIELDS)}`, { cache: "no-store" });
  return data?.cart ?? data;
}

type Ctx = { params: Promise<{ lineItemId: string }> };

/**
 * POST /api/cart/items/:lineItemId
 * Body: { quantity: number }
 * - quantity === 0 → remove the item
 * - else → update quantity
 */
export async function POST(req: Request, ctx: Ctx) {
  const tag = "[api/cart/items/:id POST]";
  const { lineItemId } = await ctx.params;                 // ← await params
  const jar = await cookies();
  const cartId = jar.get(CART_COOKIE_NAME)?.value;

  if (!cartId) return NextResponse.json({ message: "no cart" }, { status: 400 });

  try {
    const body = await req.json().catch(() => ({}));
    const quantity = Math.max(0, Number(body?.quantity));

    if (!Number.isFinite(quantity)) {
      return NextResponse.json({ message: "quantity must be a number" }, { status: 400 });
    }

    if (quantity === 0) {
      await medusaFetch(`/carts/${cartId}/line-items/${lineItemId}`, { method: "DELETE" });
    } else {
      await medusaFetch(`/carts/${cartId}/line-items/${lineItemId}`, {
        method: "POST",
        body: JSON.stringify({ quantity }),
      });
    }

    const cart = await fetchCartSnapshot(cartId);
    const res = NextResponse.json({ cart, cart_id: cartId });
    res.cookies.set(CART_COOKIE_NAME, cartId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (err: any) {
    console.error(tag, { cartId, lineItemId, err: err?.message || String(err) });
    return NextResponse.json({ message: err?.message || "failed to update item" }, { status: 400 });
  }
}

/** Alias PATCH → POST (some clients send PATCH) */
export async function PATCH(req: Request, ctx: Ctx) {
  return POST(req, ctx);
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const tag = "[api/cart/items/:id DELETE]";
  const { lineItemId } = await ctx.params;                 // ← await params
  const jar = await cookies();
  const cartId = jar.get(CART_COOKIE_NAME)?.value;

  if (!cartId) return NextResponse.json({ message: "no cart" }, { status: 400 });

  try {
    await medusaFetch(`/carts/${cartId}/line-items/${lineItemId}`, { method: "DELETE" });

    const cart = await fetchCartSnapshot(cartId);
    const res = NextResponse.json({ cart, cart_id: cartId });
    res.cookies.set(CART_COOKIE_NAME, cartId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (err: any) {
    console.error(tag, { cartId, lineItemId, err: err?.message || String(err) });
    return NextResponse.json({ message: err?.message || "failed to remove item" }, { status: 400 });
  }
}
