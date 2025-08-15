// src/app/api/search/products/route.ts
import { NextRequest, NextResponse } from "next/server";
import { searchStoreProducts } from "@/lib/medusa";

export const dynamic = "force-dynamic";

function pickDisplayPrice(prod: any): { price: number | null; currency_code: string | null } {
  const variants: any[] = Array.isArray(prod?.variants) ? prod.variants : [];
  let best: { price: number | null; currency_code: string | null } = { price: null, currency_code: null };

  for (const v of variants) {
    const cp = v?.calculated_price;
    const p =
      typeof cp?.calculated_amount === "number"
        ? cp.calculated_amount
        : typeof cp?.original_amount === "number"
        ? cp.original_amount
        : null;
    const code = cp?.currency_code ?? null;
    if (p != null && (best.price == null || p < best.price)) {
      best = { price: p, currency_code: code };
    }
  }
  return best;
}

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const q = url.searchParams.get("q")?.trim() || "";
    const limit = Number(url.searchParams.get("limit") || 5);
    const region_id = url.searchParams.get("region_id") || undefined;

    if (!q) return NextResponse.json({ items: [] });

    const params: Record<string, any> = { q, limit };
    if (region_id) params.region_id = region_id, (params.fields = "*variants.calculated_price");

    const prods = await searchStoreProducts(q, limit, params);

    const items = prods.map((p: any) => {
      const { price, currency_code } = pickDisplayPrice(p);
      return {
        kind: "prod" as const,
        id: p.id,
        handle: p.handle,
        label: p.title,
        href: `/products/${p.handle || p.id}`,
        thumbnail: p.thumbnail || (Array.isArray(p.images) && p.images[0]?.url) || null,
        price,
        currency_code,
      };
    });

    return NextResponse.json({ items });
  } catch (e) {
    console.error("GET /api/search/products failed:", e);
    return NextResponse.json({ items: [] }, { status: 200 });
  }
}
