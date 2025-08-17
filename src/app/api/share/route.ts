// src/app/api/share/route.ts
import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { slug, variantId, customerId } = await req.json();
    if (!slug) return NextResponse.json({ error: "Missing slug" }, { status: 400 });

    const h = await headers();
    const proto = h.get("x-forwarded-proto") ?? "http";
    const host = h.get("x-forwarded-host") ?? h.get("host");
    const base = `${proto}://${host}`;

    const url = new URL(`/products/${encodeURIComponent(slug)}`, base);
    if (variantId) url.searchParams.set("variant", variantId);
    if (customerId) url.searchParams.set("ref", customerId);

    return NextResponse.json({ url: url.toString() });
  } catch (e) {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}
