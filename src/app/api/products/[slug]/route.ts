// src/app/api/products/[slug]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { AUTH_COOKIE_NAME } from "@/lib/env";
import {
  fetchDefaultRegionId,
  fetchProductByHandle,
} from "@/lib/medusa";
import { normalizeProduct } from "@/lib/normalizers/product";

export const dynamic = "force-dynamic";

// NOTE: Using Promise<{ slug: string }> here silences Next's dev warning about "await params"
export async function GET(req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await ctx.params;
    if (!slug) return NextResponse.json({ message: "Not found" }, { status: 404 });

    // optional auth cookie passthrough (not required for store endpoints)
    const _token = (await cookies()).get(AUTH_COOKIE_NAME)?.value || "";

    // resolve region
    const url = new URL(req.url);
    const region_id = url.searchParams.get("region_id") || (await fetchDefaultRegionId());

    // get product by handle with region-aware fields
    const product = await fetchProductByHandle(slug, region_id || undefined);
    if (!product) return NextResponse.json({ message: "Not found" }, { status: 404 });

    const normalized = normalizeProduct(product);
    return NextResponse.json({ product: normalized }, { status: 200 });
  } catch (e) {
    console.error("GET /api/products/[slug] failed:", e);
    return NextResponse.json({ message: "Internal error" }, { status: 500 });
  }
}
