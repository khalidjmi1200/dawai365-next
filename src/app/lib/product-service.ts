import { storeApi, errMsg } from "./medusa-core";
import { fixMediaUrl } from "@/lib/media";

/** Fields for PDP/detail requests */
const PDP_FIELDS =
  "*variants.calculated_price,images.url,thumbnail,title,subtitle,description,options.*,variants.*,collection,tags,origin_country,type,+product_extra.*";

/** Fields for list/search cards */
const LIST_FIELDS =
  "*variants.calculated_price,images.url,thumbnail,handle,title,subtitle,created_at";

/* ---------------- core lookups ---------------- */

/** Resolve a product id from a handle (regionless and tiny payload) */
export async function resolveProductIdByHandle(handle: string): Promise<string | null> {
  try {
    const { data } = await storeApi.get("/products", {
      params: { handle, limit: 1, fields: "id,handle" },
    });
    return Array.isArray(data?.products) && data.products[0]?.id
      ? data.products[0].id
      : null;
  } catch (e) {
    throw new Error(`resolveProductIdByHandle failed: ${errMsg(e)}`);
  }
}

/** Fetch by id, trying with region first (for pricing) then without (for resiliency) */
export async function fetchProductById(id: string, region_id?: string | null) {
  const params: Record<string, any> = { fields: PDP_FIELDS };
  if (region_id) params.region_id = region_id;

  try {
    const { data } = await storeApi.get(`/products/${id}`, { params });
    return normalizeProduct(data?.product || null);
  } catch {
    const { data } = await storeApi.get(`/products/${id}`, {
      params: { fields: PDP_FIELDS },
    });
    return normalizeProduct(data?.product || null);
  }
}

/** Fetch by handle via id resolution (region-safe) */
export async function fetchProductByHandle(handle: string, region_id?: string | null) {
  const id = await resolveProductIdByHandle(handle);
  if (!id) return null;
  return fetchProductById(id, region_id);
}

/**
 * Smart fetch for PDP routes that accept either a handle or a product id.
 */
export async function fetchProductBySlug(slug: string, region_id?: string | null) {
  const s = decodeURIComponent(slug).trim();

  if (/^prod_[0-9A-Za-z]+/.test(s)) {
    return fetchProductById(s, region_id);
  }

  const byHandle = await fetchProductByHandle(s, region_id);
  if (byHandle) return byHandle;

  try {
    const { data } = await storeApi.get("/products", {
      params: { q: s, limit: 5, fields: PDP_FIELDS + ",id,handle" },
    });
    const list: any[] = Array.isArray(data?.products) ? data.products : [];
    const exact = list.find(
      (p) => (p?.handle || "").toLowerCase() === s.toLowerCase()
    );
    return normalizeProduct(exact || null);
  } catch {
    return null;
  }
}

/* ---------------- lists & search ---------------- */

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
    thumbnail:
      fixMediaUrl(p.thumbnail) ||
      (Array.isArray(p.images) && fixMediaUrl(p.images[0]?.url)) ||
      null,
  }));
}

/* ---------------- normalizers ---------------- */

function normalizeProduct(p: any) {
  if (!p) return p;

  // media normalization
  p.thumbnail = fixMediaUrl(p.thumbnail);
  if (Array.isArray(p.images)) {
    p.images = p.images.map((img: any) => ({ ...img, url: fixMediaUrl(img?.url) }));
  }

  // map product_extra -> UI props (camelCase on the app side)
  const x = p.product_extra || {};

  const highlights   = Array.isArray(x.highlights)    ? x.highlights    : [];
  const directions   = Array.isArray(x.directions)    ? x.directions    : (x.directions ? [x.directions] : []);
  const warnings     = Array.isArray(x.warnings)      ? x.warnings      : (x.warnings   ? [x.warnings]   : []);
  const sideEffects  = Array.isArray(x.side_effects)  ? x.side_effects  : (x.side_effects ? [x.side_effects] : []);
  const interactions = Array.isArray(x.interactions)  ? x.interactions  : (x.interactions ? [x.interactions] : []);
  const composition  = Array.isArray(x.composition)   ? x.composition   : [];
  const suitableFor  = Array.isArray(x.suitable_for)  ? x.suitable_for  : (x.suitable_for ? [x.suitable_for] : []);

  p.benefits     = highlights;        // alias for UI
  p.directions   = directions;
  p.composition  = composition;
  p.warnings     = warnings;
  p.sideEffects  = sideEffects;
  p.interactions = interactions;
  p.suitableFor  = suitableFor;
  p.storage      = typeof x.storage === "string" ? x.storage : null;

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
