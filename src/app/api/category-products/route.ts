// src/app/api/category-products/route.ts
import { NextRequest, NextResponse } from "next/server";
import { listProducts } from "@/lib/product-service";
import { getDefaultRegionId } from "@/lib/region";

export const dynamic = "force-dynamic";

function minDisplayPrice(prod: any): { price: number | null; currency: string | null } {
  const variants: any[] = Array.isArray(prod?.variants) ? prod.variants : [];
  let best: { price: number | null; currency: string | null } = { price: null, currency: null };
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
      best = { price: p, currency: code };
    }
  }
  return best;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const categoryId = (searchParams.get("categoryId") || "").trim();
    const limit = Math.max(1, Math.min(40, Number(searchParams.get("limit") || 20)));

    if (!categoryId) {
      return NextResponse.json({ items: [] }, { status: 200 });
    }

    const regionId = await getDefaultRegionId().catch(() => null);

    // We pass category_id and region_id through the consistent service
    const prods = await listProducts({
      category_id: [categoryId],
      limit,
      ...(regionId ? { region_id: regionId } : {}),
    });

    const items = prods.map((p: any) => {
      const { price, currency } = minDisplayPrice(p);
      return {
        id: p.id,
        href: `/products/${p.handle || p.id}`,
        label: p.title,
        thumbnail: p.thumbnail, // already normalized by product-service
        price,
        currency_code: currency,
      };
    });

    return NextResponse.json({ items }, { status: 200 });
  } catch (e) {
    console.error("GET /api/category-products failed:", e);
    return NextResponse.json({ items: [] }, { status: 200 });
  }
}
