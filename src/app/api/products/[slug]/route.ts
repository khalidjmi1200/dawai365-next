// src/app/api/products/[slug]/route.ts
import { NextRequest, NextResponse } from "next/server"
import { fetchDefaultRegionId, fetchProductByHandle, fetchProductDetail } from "@/lib/medusa"
import { toUIProduct } from "@/lib/normalizers/product"

export const dynamic = "force-dynamic"

export async function GET(
  req: NextRequest,
  ctx: { params: { slug: string } }
) {
  const slug = ctx.params?.slug
  if (!slug) return NextResponse.json({ product: null }, { status: 404 })

  try {
    // region-aware (falls back if none was passed)
    const url = new URL(req.url)
    const region_id = url.searchParams.get("region_id") || (await fetchDefaultRegionId()) || undefined

    // Try handle first
    let raw = await fetchProductByHandle(slug, region_id)

    // If not found by handle, treat slug as id
    if (!raw) {
      raw = await fetchProductDetail(slug, region_id)
    }

    if (!raw) {
      return NextResponse.json({ product: null }, { status: 404 })
    }

    const product = toUIProduct(raw)
    return NextResponse.json({ product }, { status: 200 })
  } catch (e) {
    console.error("GET /api/products/[slug] failed:", e)
    return NextResponse.json({ product: null }, { status: 500 })
  }
}
