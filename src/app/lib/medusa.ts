// src/app/lib/medusa.ts
import axios from "axios"
import { MEDUSA_BASE_URL, MEDUSA_STORE_URL, MEDUSA_PUBLISHABLE_KEY } from "./env"

// ---------------------- Axios instances ----------------------
export const adminApi = axios.create({
  baseURL: MEDUSA_BASE_URL,
  headers: { "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY },
})

export const storeApi = axios.create({
  baseURL: MEDUSA_STORE_URL,
  headers: { "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY },
})

// ---------------------- Utilities ----------------------
function errMsg(e: unknown) {
  if (axios.isAxiosError(e)) return (e.response?.data as any)?.message || e.message
  return String(e)
}

/**
 * Helper: builds default `fields` string for product list/detail endpoints.
 * Includes calculated price for variants + pharma extras.
 * You can override by passing your own `fields` in params where needed.
 */
function defaultProductFields(extra: string[] = []) {
  const base = ["*variants.calculated_price", "product_extra.*"]
  const merged = [...base, ...extra].filter(Boolean)
  return merged.join(",")
}

// ---------------------- Regions (STORE) ----------------------
export async function fetchRegions() {
  try {
    const { data } = await storeApi.get("/regions")
    return data?.regions ?? []
  } catch (e) {
    throw new Error(`fetchRegions failed: ${errMsg(e)}`)
  }
}

let _defaultRegionId: string | null = null
export async function fetchDefaultRegionId() {
  if (_defaultRegionId) return _defaultRegionId
  const regions = await fetchRegions()
  _defaultRegionId = regions?.[0]?.id ?? null
  return _defaultRegionId
}

// ---------------------- Products (STORE) ----------------------
/**
 * Generic product list fetcher.
 * If you don't pass `params.fields`, we include pricing + product_extra by default.
 */
export async function fetchStoreProducts(params: Record<string, any> = {}) {
  try {
    const withDefaults = {
      fields: params.fields ?? defaultProductFields(),
      ...params,
    }
    const { data } = await storeApi.get("/products", { params: withDefaults })
    return data?.products ?? []
  } catch (e) {
    throw new Error(`fetchStoreProducts failed: ${errMsg(e)}`)
  }
}

/**
 * Fetch a single product by ID with calculated price + product_extra.
 */
export async function fetchProductDetail(id: string, region_id?: string) {
  try {
    const params: Record<string, any> = {
      fields: defaultProductFields(),
    }
    if (region_id) params.region_id = region_id

    const { data } = await storeApi.get(`/products/${id}`, { params })
    return data?.product
  } catch (e) {
    throw new Error(`fetchProductDetail failed: ${errMsg(e)}`)
  }
}

/**
 * Fetch first product matching handle with calculated price + product_extra.
 */
export async function fetchProductByHandle(handle: string, region_id?: string) {
  try {
    const params: Record<string, any> = {
      handle,
      limit: 1,
      fields: defaultProductFields(),
    }
    if (region_id) params.region_id = region_id

    const { data } = await storeApi.get("/products", { params })
    return Array.isArray(data?.products) ? data.products[0] : null
  } catch (e) {
    throw new Error(`fetchProductByHandle failed: ${errMsg(e)}`)
  }
}

// ---------------------- Collections (ADMIN for list, STORE for items) ----------------------
export async function fetchCollections() {
  try {
    const { data } = await adminApi.get("/collections")
    return data?.collections ?? []
  } catch (e) {
    throw new Error(`fetchCollections failed: ${errMsg(e)}`)
  }
}

export async function fetchProductsByCollection(
  collectionId: string,
  regionId?: string,
  limit = 4
) {
  const params: Record<string, any> = {
    collection_id: collectionId,
    limit,
    fields: defaultProductFields(),
  }
  if (regionId) params.region_id = regionId
  return fetchStoreProducts(params)
}

// ---------------------- Search (STORE) ----------------------
/**
 * Search store products. If you don't pass `extra.fields`,
 * we include pricing + product_extra by default so search cards can show real data.
 */
export async function searchStoreProducts(
  q: string,
  limit = 5,
  extra: Record<string, any> = {}
) {
  try {
    const params: Record<string, any> = {
      q,
      limit,
      fields: extra.fields ?? defaultProductFields(),
      ...extra,
    }
    const { data } = await storeApi.get("/products", { params })
    return data?.products ?? []
  } catch (e) {
    throw new Error(`searchStoreProducts failed: ${errMsg(e)}`)
  }
}

// ---------------------- Bare fetch helper (optional) ----------------------
export async function fetchStoreJSON<T>(
  path: string,
  init?: RequestInit & { revalidate?: number }
) {
  const { revalidate = 60, ...rest } = init || {}
  const res = await fetch(`${MEDUSA_STORE_URL}${path}`, {
    ...rest,
    headers: {
      "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
      "content-type": "application/json",
      ...(rest?.headers || {}),
    },
    next: { revalidate },
  })
  if (!res.ok) throw new Error(`fetch ${path} failed: ${res.status}`)
  return (await res.json()) as T
}


// ----- Categories (STORE endpoints) -----
export async function fetchCategoryByHandle(handle: string) {
  try {
    const { data } = await storeApi.get("/product-categories", {
      params: { handle, limit: 1 },
    });
    const cat = Array.isArray(data?.product_categories) ? data.product_categories[0] : null;
    return cat;
  } catch (e) {
    throw new Error(`fetchCategoryByHandle failed: ${errMsg(e)}`);
  }
}

export async function fetchChildCategories(parentId: string, limit = 50) {
  try {
    const { data } = await storeApi.get("/product-categories", {
      params: { parent_category_id: parentId, limit },
    });
    return data?.product_categories ?? [];
  } catch (e) {
    throw new Error(`fetchChildCategories failed: ${errMsg(e)}`);
  }
}

export async function fetchProductsByCategoryIds(
  categoryIds: string[],
  regionId?: string,
  limit = 24,
  offset = 0
) {
  try {
    const params: Record<string, any> = {
      category_id: categoryIds,
      limit,
      offset,
      fields: "*variants.calculated_price,images.url,thumbnail,handle,title",
    };
    if (regionId) params.region_id = regionId;
    const { data } = await storeApi.get("/products", { params });
    return data?.products ?? [];
  } catch (e) {
    throw new Error(`fetchProductsByCategoryIds failed: ${errMsg(e)}`);
  }
}
