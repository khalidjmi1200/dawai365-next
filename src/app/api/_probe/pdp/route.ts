import { NextRequest, NextResponse } from "next/server";
import { getDefaultRegionId } from "@/lib/region";
import { fetchProductBySlug } from "@/lib/product-service";
import { MEDUSA_STORE_URL } from "@/lib/env";

export const runtime = "nodejs";          // ✅
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug") || "";
  const regionId = await getDefaultRegionId().catch(() => null);

  const withRegion = slug ? await fetchProductBySlug(slug, regionId) : null;
  const noRegion = slug ? await fetchProductBySlug(slug, null) : null;

  return NextResponse.json({
    env: { MEDUSA_STORE_URL, regionId },
    slug,
    foundWithRegion: !!withRegion,
    foundNoRegion: !!noRegion,
    productHandle: withRegion?.handle || noRegion?.handle || null,
    productId: withRegion?.id || noRegion?.id || null,
  });
}
