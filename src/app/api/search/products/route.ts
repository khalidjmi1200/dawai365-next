// src/app/api/search/products/route.ts
import { NextRequest, NextResponse } from "next/server";
import { searchProducts } from "@/lib/product-service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim();
    const limit = Math.max(1, Math.min(10, Number(searchParams.get("limit") || 5)));
    if (q.length < 2) return NextResponse.json({ items: [] });
    const items = await searchProducts(q, limit);
    return NextResponse.json({ items });
  } catch (e) {
    console.error("GET /api/search/products failed:", e);
    return NextResponse.json({ items: [] }, { status: 200 });
  }
}
