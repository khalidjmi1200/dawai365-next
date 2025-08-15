// src/app/api/products/[slug]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { AUTH_COOKIE_NAME, MEDUSA_PUBLISHABLE_KEY, MEDUSA_STORE_URL } from "@/lib/env";
import { normalizeProduct } from "@/lib/normalizers/product";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  try {
    // ✅ await params
    const { slug } = await ctx.params;

    const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value || "";
    const headers: HeadersInit = {
      "content-type": "application/json",
      "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    };

    // try by handle first
    const byHandle = await fetch(`${MEDUSA_STORE_URL}/products?handle=${encodeURIComponent(slug)}`, {
      headers,
      cache: "no-store",
    });

    if (!byHandle.ok) {
      const text = await byHandle.text().catch(() => "");
      return NextResponse.json({ message: text || "Lookup failed" }, { status: byHandle.status });
    }

    const j = await byHandle.json().catch(() => ({} as any));
    const raw = Array.isArray(j?.products) && j.products.length ? j.products[0] : null;

    if (!raw) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }

    const product = normalizeProduct(raw);
    return NextResponse.json({ product }, { status: 200 });
  } catch (err) {
    console.error("GET /api/products/[slug] crashed:", err);
    return NextResponse.json({ message: "Internal error" }, { status: 500 });
  }
}
