import axios from "axios";
import { MEDUSA_BASE_URL, MEDUSA_STORE_URL, MEDUSA_PUBLISHABLE_KEY } from "./env";

// ----- Axios instances -----
export const adminApi = axios.create({
  baseURL: MEDUSA_BASE_URL,
  headers: { "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY },
//   withCredentials: true,
});

export const storeApi = axios.create({
  baseURL: MEDUSA_STORE_URL,
  headers: { "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY },
//   withCredentials: true,
});

// ----- Utilities -----
function errMsg(e: unknown) {
  if (axios.isAxiosError(e)) return (e.response?.data as any)?.message || e.message;
  return String(e);
}

// Regions
export async function fetchRegions() {
  try {
    const { data } = await adminApi.get("/regions");
    return data?.regions ?? [];
  } catch (e) {
    throw new Error(`fetchRegions failed: ${errMsg(e)}`);
  }
}

let _defaultRegionId: string | null = null;
export async function fetchDefaultRegionId() {
  if (_defaultRegionId) return _defaultRegionId;
  const regions = await fetchRegions();
  _defaultRegionId = regions?.[0]?.id ?? null;
  return _defaultRegionId;
}

// Products
export async function fetchStoreProducts(params: Record<string, any>) {
  try {
    const { data } = await storeApi.get("/products", { params });
    return data?.products ?? [];
  } catch (e) {
    throw new Error(`fetchStoreProducts failed: ${errMsg(e)}`);
  }
}

export async function fetchProductDetail(id: string, region_id?: string) {
  try {
    const params: Record<string, any> = { fields: "*variants.calculated_price" };
    if (region_id) params.region_id = region_id;
    const { data } = await storeApi.get(`/products/${id}`, { params });
    return data?.product;
  } catch (e) {
    throw new Error(`fetchProductDetail failed: ${errMsg(e)}`);
  }
}

// Collections
export async function fetchCollections() {
  try {
    const { data } = await adminApi.get("/collections");
    return data?.collections ?? [];
  } catch (e) {
    throw new Error(`fetchCollections failed: ${errMsg(e)}`);
  }
}

export async function fetchProductsByCollection(collectionId: string, regionId?: string, limit = 4) {
  const params: Record<string, any> = {
    collection_id: collectionId,
    fields: "*variants.calculated_price",
    limit,
  };
  if (regionId) params.region_id = regionId;
  return fetchStoreProducts(params);
}

// Categories
export async function fetchStoreCategories() {
  try {
    const { data } = await storeApi.get("/product-categories", {
      params: { include_descendants_tree: true },
    });
    return data?.product_categories ?? [];
  } catch (e) {
    throw new Error(`fetchStoreCategories failed: ${errMsg(e)}`);
  }
}

export async function fetchTopLevelCategories() {
  const all = await fetchStoreCategories();
  return all.filter((c: any) => c.parent_category_id === null);
}

// src/app/lib/medusa.ts (add this)
export async function searchStoreProducts(
  q: string,
  limit = 5,
  extra: Record<string, any> = {}
) {
  try {
    const params: Record<string, any> = { q, limit, ...extra };
    // If you want region-aware pricing in search cards:
    // if (extra.region_id) params.fields = "*variants.calculated_price";
    const { data } = await storeApi.get("/products", { params });
    return data?.products ?? [];
  } catch (e) {
    throw new Error(`searchStoreProducts failed: ${errMsg(e)}`);
  }
}
