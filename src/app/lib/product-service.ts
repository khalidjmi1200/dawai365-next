// src/app/lib/product-service.ts
import { storeApi, errMsg } from "./medusa-core";
import { fixMediaUrl } from "@/lib/media";

const PDP_FIELDS =
  "*variants.calculated_price,images.url,thumbnail,title,subtitle,description,options.*,variants.*,collection,tags,origin_country,rx_required,rating,directions,composition,warnings,side_effects,interactions,storage,type";

const LIST_FIELDS =
  "*variants.calculated_price,images.url,thumbnail,handle,title,subtitle,created_at";

export async function resolveProductIdByHandle(handle: string): Promise<string | null> {
  try {
    const { data } = await storeApi.get("/products", {
      params: { handle, limit: 1, fields: "id,handle" }, // tiny, regionless
    });
    return Array.isArray(data?.products) && data.products[0]?.id ? data.products[0].id : null;
  } catch (e) {
    throw new Error(`resolveProductIdByHandle failed: ${errMsg(e)}`);
  }
}

export async function fetchProductById(id: string, region_id?: string | null) {
  const params: Record<string, any> = { fields: PDP_FIELDS };
  if (region_id) params.region_id = region_id;

  try {
    const { data } = await storeApi.get(`/products/${id}`, { params });
    return normalizeProduct(data?.product || null);
  } catch {
    const { data } = await storeApi.get(`/products/${id}`, { params: { fields: PDP_FIELDS } });
    return normalizeProduct(data?.product || null);
  }
}

export async function fetchProductByHandle(handle: string, region_id?: string | null) {
  const id = await resolveProductIdByHandle(handle);
  if (!id) return null;
  return fetchProductById(id, region_id);
}

export async function listProducts(params: Record<string, any> = {}) {
  const q = { fields: params.fields ?? LIST_FIELDS, ...params };
  const { data } = await storeApi.get("/products", { params: q });
  const products = Array.isArray(data?.products) ? data.products : [];
  return products.map(normalizeProductListItem);
}

export async function searchProducts(q: string, limit = 5) {
  const { data } = await storeApi.get("/products", {
    params: { q, limit, fields: "id,handle,title,thumbnail,images.url" },
  });
  const items = Array.isArray(data?.products) ? data.products : [];
  return items.map((p: any) => ({
    kind: "prod" as const,
    id: p.id,
    handle: p.handle,
    label: p.title,
    href: `/products/${p.handle || p.id}`,
    thumbnail: fixMediaUrl(p.thumbnail) ||
               (Array.isArray(p.images) && fixMediaUrl(p.images[0]?.url)) ||
               null,
  }));
}

/* ---------------- normalizers ---------------- */

function normalizeProduct(p: any) {
  if (!p) return p;
  p.thumbnail = fixMediaUrl(p.thumbnail);
  if (Array.isArray(p.images)) {
    p.images = p.images.map((img: any) => ({ ...img, url: fixMediaUrl(img?.url) }));
  }
  return p;
}

function normalizeProductListItem(p: any) {
  return {
    ...p,
    thumbnail:
      fixMediaUrl(p.thumbnail) ||
      (Array.isArray(p.images) && fixMediaUrl(p.images[0]?.url)) ||
      null,
  };
}
