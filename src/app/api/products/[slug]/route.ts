import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  MEDUSA_STORE_URL,
  MEDUSA_PUBLISHABLE_KEY,
  AUTH_COOKIE_NAME,
} from "@/lib/env";
import { normalizeProduct } from "@/lib/normalizers/product";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function fetchByHandleLike(slug: string, headers: HeadersInit) {
  // Primary attempt: some Medusa builds support handle=
  const byHandle = new URL(`${MEDUSA_STORE_URL}/products`);
  byHandle.searchParams.set("handle", slug);
  byHandle.searchParams.set("limit", "1");
  try {
    const res = await fetch(byHandle.toString(), { headers, cache: "no-store" });
    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      const prod = Array.isArray(data?.products) ? data.products[0] : null;
      if (prod) return prod;
    }
  } catch { /* ignore */ }

  // Fallback: use full-text search and then exact-match the handle client-side
  const byQuery = new URL(`${MEDUSA_STORE_URL}/products`);
  byQuery.searchParams.set("q", slug);
  byQuery.searchParams.set("limit", "20");
  const res2 = await fetch(byQuery.toString(), { headers, cache: "no-store" });
  if (!res2.ok) return null;
  const data2 = await res2.json().catch(() => ({}));
  const list: any[] = Array.isArray(data2?.products) ? data2.products : [];
  return list.find((p) => p?.handle === slug) ?? null;
}

async function fetchById(id: string, headers: HeadersInit) {
  // Try direct /products/:id
  const direct = await fetch(`${MEDUSA_STORE_URL}/products/${id}`, { headers, cache: "no-store" });
  if (direct.ok) {
    const p = await direct.json().catch(() => ({}));
    return p?.product ?? p ?? null;
  }
  // Fallback: /products?ids=
  const url = new URL(`${MEDUSA_STORE_URL}/products`);
  url.searchParams.set("ids", id);
  url.searchParams.set("limit", "1");
  const res = await fetch(url.toString(), { headers, cache: "no-store" });
  if (!res.ok) return null;
  const data = await res.json().catch(() => ({}));
  return Array.isArray(data?.products) ? data.products[0] : null;
}

export async function GET(_req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const slug = params.slug;
    const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value || "";
    const headers: HeadersInit = {
      "content-type": "application/json",
      "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    };

    let prod = await fetchByHandleLike(slug, headers);
    if (!prod && slug.startsWith("prod_")) {
      prod = await fetchById(slug, headers);
    }
    if (!prod) return NextResponse.json({ message: "Not found" }, { status: 404 });

    return NextResponse.json({ product: normalizeProduct(prod) }, { status: 200 });
  } catch (err) {
    console.error("API /api/products/[slug] crashed:", err);
    return NextResponse.json({ message: "Internal error" }, { status: 500 });
  }
}
