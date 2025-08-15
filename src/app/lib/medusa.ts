// src/app/lib/medusa.ts
import axios from "axios";
import { MEDUSA_BASE_URL, MEDUSA_STORE_URL, MEDUSA_PUBLISHABLE_KEY } from "./env";

// ----- Axios instances -----
export const adminApi = axios.create({
  baseURL: MEDUSA_BASE_URL,
  headers: { "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY },
});

export const storeApi = axios.create({
  baseURL: MEDUSA_STORE_URL,
  headers: { "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY },
});

// ----- Utilities -----
function errMsg(e: unknown) {
  if (axios.isAxiosError(e)) return (e.response?.data as any)?.message || e.message;
  return String(e);
}

// ----- Regions (use STORE endpoint) -----
export async function fetchRegions() {
  try {
    const { data } = await storeApi.get("/regions");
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

// ----- Products -----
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

// Optional: by handle -> product (first match)
export async function fetchProductByHandle(handle: string, region_id?: string) {
  try {
    const params: Record<string, any> = {
      handle,
      limit: 1,
      fields: "*variants.calculated_price",
    };
    if (region_id) params.region_id = region_id;

    const { data } = await storeApi.get("/products", { params });
    return Array.isArray(data?.products) ? data.products[0] : null;
  } catch (e) {
    throw new Error(`fetchProductByHandle failed: ${errMsg(e)}`);
  }
}

// ----- Collections -----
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

// ----- Search (can be region-aware when region_id is passed) -----
export async function searchStoreProducts(
  q: string,
  limit = 5,
  extra: Record<string, any> = {}
) {
  try {
    const params: Record<string, any> = { q, limit, ...extra };
    // if extra.region_id present, fields already can include calculated_price
    const { data } = await storeApi.get("/products", { params });
    return data?.products ?? [];
  } catch (e) {
    throw new Error(`searchStoreProducts failed: ${errMsg(e)}`);
  }
}

// ----- Bare fetch helper (useful if needed) -----
export async function fetchStoreJSON<T>(path: string, init?: RequestInit & { revalidate?: number }) {
  const { revalidate = 60, ...rest } = init || {};
  const res = await fetch(`${MEDUSA_STORE_URL}${path}`, {
    ...rest,
    headers: {
      "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
      "content-type": "application/json",
      ...(rest?.headers || {}),
    },
    next: { revalidate },
  });
  if (!res.ok) throw new Error(`fetch ${path} failed: ${res.status}`);
  return (await res.json()) as T;
}
