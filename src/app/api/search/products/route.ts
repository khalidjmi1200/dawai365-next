// src/app/api/search/products/route.ts
import { NextRequest, NextResponse } from "next/server";
import { searchStoreProducts } from "../../../lib/medusa";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q")?.trim() || "";
  const limit = Number(url.searchParams.get("limit") || "5");

  if (!q) return NextResponse.json({ items: [] }, { status: 200 });

  try {
    // Optionally pass region_id if you want region pricing:
    // const regionId = await fetchDefaultRegionId();
    console.log(url)
    const products = await searchStoreProducts(q, limit /*, { region_id: regionId }*/);

    // Map to your existing suggestion format
    const items = products.map((p: any) => ({
      kind: "prod" as const,
      id: p.id,
      handle: p.handle,
      label: p.title,
      href: `/products/${p.handle || p.id}`,
      thumbnail: p.thumbnail || p.images?.[0]?.url || null,
    }));

    console.log(items)

    return NextResponse.json({ items }, { status: 200 });
  } catch (err) {
    console.error("Search API failed:", err);
    return NextResponse.json({ items: [] }, { status: 200 });
  }
}
