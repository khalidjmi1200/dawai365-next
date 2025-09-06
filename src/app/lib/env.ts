// src/app/lib/env.ts
function str(v?: string | null) {
  return (v || "").trim();
}
function stripSlash(v: string) {
  return v.replace(/\/+$/, "");
}

/** ---------- Base / Store URLs ---------- */
// Prefer NEXT_PUBLIC_* then MEDUSA_STORE_URL, else compose from MEDUSA_URL
const RAW_PUBLIC_STORE =
  str(process.env.NEXT_PUBLIC_MEDUSA_API_URL) ||
  str(process.env.NEXT_PUBLIC_MEDUSA_URL) ||
  str(process.env.MEDUSA_STORE_URL) ||
  (str(process.env.MEDUSA_URL) ? `${stripSlash(process.env.MEDUSA_URL!)}/store` : "");

const RAW = stripSlash(RAW_PUBLIC_STORE);
export const MEDUSA_BASE_URL = RAW.replace(/\/store$/, "");
export const MEDUSA_STORE_URL = MEDUSA_BASE_URL ? `${MEDUSA_BASE_URL}/store` : "";

/** ---------- Keys ---------- */
export const MEDUSA_PUBLISHABLE_KEY =
  str(process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY) ||
  str(process.env.MEDUSA_PUBLISHABLE_KEY) ||
  str(process.env.PUBLISHABLE_KEY); // fallback name you used earlier

/** ---------- Auth URL ---------- */
export const MEDUSA_AUTH_URL = stripSlash(
  str(process.env.MEDUSA_AUTH_URL) ||
  str(process.env.NEXT_PUBLIC_MEDUSA_AUTH_URL) ||
  (MEDUSA_BASE_URL ? `${MEDUSA_BASE_URL}/auth` : "")
);

/** ---------- Cookies ---------- */
export const AUTH_COOKIE_NAME = str(process.env.AUTH_COOKIE_NAME) || "d365_ct";
export const CART_COOKIE_NAME = str(process.env.CART_COOKIE_NAME) || "cart_id";

export const COOKIE_MAX_AGE_DAYS = Number(
  process.env.NEXT_PUBLIC_CART_COOKIE_MAX_AGE_DAYS || 30
)

/** ---------- Payments (v2 helper) ---------- */
const DEFAULT_PROVIDER_FALLBACK = "pp_system_default" as const;

export const MEDUSA_DEFAULT_PROVIDER_ID =
  str(process.env.MEDUSA_DEFAULT_PROVIDER_ID) || DEFAULT_PROVIDER_FALLBACK;

/** Optional: let the UI list choices in v2 (comma-separated ids) */
export const NEXT_PUBLIC_PAYMENT_CHOICES =
  str(process.env.NEXT_PUBLIC_PAYMENT_CHOICES) || DEFAULT_PROVIDER_FALLBACK;

/** ---------- Media / Site Base ---------- */
export const NEXT_PUBLIC_MEDIA_BASE = stripSlash(
  str(process.env.NEXT_PUBLIC_MEDIA_BASE) || MEDUSA_BASE_URL
);

export const NEXT_PUBLIC_BASE_URL = str(process.env.NEXT_PUBLIC_BASE_URL);
