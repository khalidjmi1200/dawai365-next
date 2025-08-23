import { NextRequest, NextResponse } from "next/server";
import { getDefaultRegionId } from "@/lib/region";
import { fetchProductBySlug } from "@/lib/product-service";
import { toUIProduct } from "@/lib/normalizers/product";

export const runtime = "nodejs";          // ✅
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, ctx: { params: { slug: string } }) {
  const slug = ctx.params?.slug;
  if (!slug) return NextResponse.json({ product: null }, { status: 404 });

  try {
    const url = new URL(req.url);
    const regionId =
      url.searchParams.get("region_id") || (await getDefaultRegionId().catch(() => null)) || undefined;

    // Same resilient logic as PDP
    let raw = await fetchProductBySlug(slug, regionId);
    if (!raw) raw = await fetchProductBySlug(slug, null);

    if (!raw) return NextResponse.json({ product: null }, { status: 404 });

    const product = toUIProduct(raw);
    return NextResponse.json({ product }, { status: 200 });
  } catch (e) {
    console.error("GET /api/products/[slug] failed:", e);
    return NextResponse.json({ product: null }, { status: 500 });
  }
}
