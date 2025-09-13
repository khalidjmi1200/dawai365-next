import { NextRequest, NextResponse } from "next/server";
import { getDefaultRegionId } from "@/lib/region";
import { fixMediaUrl } from "@/lib/media";
import { storeApi } from "@/lib/medusa-core";
import { fetchStoreProducts } from "@/lib/medusa";

export const dynamic = "force-dynamic";

function normalizeHandle(h?: string | null) {
  if (!h) return "";
  return h
    .trim()
    .replace(/^\/+/, "")
    .replace(/\u2019|'/g, "") // drop both curly & straight apostrophes
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

async function resolveCollectionIdByHandle(handle: string): Promise<string | null> {
  const tries = ["/product-collections", "/collections"];
  for (const path of tries) {
    try {
      const { data } = await storeApi.get(path, {
        params: { handle, limit: 1, fields: "id,handle" },
      });
      const arr = Array.isArray((data as any)?.product_collections)
        ? (data as any).product_collections
        : Array.isArray((data as any)?.collections)
        ? (data as any).collections
        : [];
      if (arr[0]?.id) return arr[0].id as string;
    } catch {}
  }
  return null;
}

function pickCheapestVariant(prod: any) {
  const variants: any[] = Array.isArray(prod?.variants) ? prod.variants : [];
  if (!variants.length) return null;

  // Prefer the variant with the lowest calculated_amount
  const byCalc = variants
    .filter((v) => typeof v?.calculated_price?.calculated_amount === "number")
    .sort(
      (a, b) =>
        a.calculated_price.calculated_amount - b.calculated_price.calculated_amount
    )[0];
  if (byCalc) return byCalc;

  // Fallback: by original_amount, then first
  const byOrig = variants
    .filter((v) => typeof v?.calculated_price?.original_amount === "number")
    .sort(
      (a, b) =>
        (a.calculated_price.original_amount ?? Number.POSITIVE_INFINITY) -
        (b.calculated_price.original_amount ?? Number.POSITIVE_INFINITY)
    )[0];
  return byOrig ?? variants[0];
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const limit = Number(url.searchParams.get("limit") || 12);
  const rawHandle = url.searchParams.get("handle");
  const cartId = url.searchParams.get("cart_id") || undefined;

  let collectionId =
    process.env.NEXT_PUBLIC_DEALS_COLLECTION_ID ||
    process.env.MEDUSA_DEALS_COLLECTION_ID ||
    "";

  if (rawHandle) {
    const handle = normalizeHandle(rawHandle);
    const resolved = await resolveCollectionIdByHandle(handle);
    if (resolved) collectionId = resolved;
  }

  if (!collectionId) {
    return NextResponse.json({ items: [] }, { status: 200 });
  }

  try {
    const regionId = (await getDefaultRegionId()) ?? undefined;

    const products = await fetchStoreProducts({
      collection_id: collectionId,
      region_id: regionId,
      cart_id: cartId, // optional, improves accuracy for cart-scoped rules
      limit,
      // IMPORTANT: *variants.calculated_price must be first to get pricing
      fields:
        "*variants.calculated_price,+variants.id,images.url,thumbnail,handle,title,subtitle",
    });

    const items = (products ?? []).map((p: any) => {
      const v = pickCheapestVariant(p);
      const cp = v?.calculated_price ?? {};
      const price: number | null =
        typeof cp.calculated_amount === "number" ? cp.calculated_amount : null;

      // If original_amount is missing, treat MRP as current price (no discount)
      const mrp: number | null =
        typeof cp.original_amount === "number"
          ? cp.original_amount
          : price;

      const is_sale: boolean =
        cp?.calculated_price?.price_list_type === "sale";

      const discount_amount =
        price != null && mrp != null && mrp > price ? mrp - price : 0;

      const discount_pct =
        price != null && mrp != null && mrp > price
          ? Math.round(((mrp - price) / mrp) * 100)
          : 0;

      const currency_code =
        (cp.currency_code as string | undefined) ?? "INR";

      return {
        id: p.id,
        title: p.title,
        href: `/products/${p.handle || p.id}`,
        thumbnail: fixMediaUrl(p.thumbnail),
        subtitle: p.subtitle ?? null,

        // for ProductCard
        price,
        mrp,
        currency_code,

        // optional extras if you want to render badges/labels differently
        is_sale,
        discount_amount,
        discount_pct,
      };
    });

    return NextResponse.json({ items }, { status: 200 });
  } catch (e) {
    console.error("GET /api/deals-of-day failed:", e);
    return NextResponse.json({ items: [] }, { status: 200 });
  }
}
