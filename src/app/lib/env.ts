// src/app/lib/env.ts
function str(v?: string | null) {
  return (v || "").trim();
}

// Accept both public and server names
const RAW_PUBLIC_STORE =
  str(process.env.NEXT_PUBLIC_MEDUSA_API_URL) || // preferred
  str(process.env.MEDUSA_STORE_URL);             // legacy support

// Normalize: remove trailing '/', and if it ends with '/store', also expose base
const RAW = RAW_PUBLIC_STORE.replace(/\/$/, "");
export const MEDUSA_BASE_URL = RAW.replace(/\/store$/, "");     // e.g. https://medical-store-b33q.onrender.com
export const MEDUSA_STORE_URL = MEDUSA_BASE_URL
  ? `${MEDUSA_BASE_URL}/store`
  : "";

// Publishable key (public)
export const MEDUSA_PUBLISHABLE_KEY =
  str(process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY) ||
  str(process.env.MEDUSA_PUBLISHABLE_KEY); // fallback

// Auth URL (server) — do NOT throw if missing; default to /auth on base
export const MEDUSA_AUTH_URL = (
  str(process.env.MEDUSA_AUTH_URL) ||
  str(process.env.NEXT_PUBLIC_MEDUSA_AUTH_URL) ||
  (MEDUSA_BASE_URL ? `${MEDUSA_BASE_URL}/auth` : "")
).replace(/\/$/, "");

// Cookie name with safe default
export const AUTH_COOKIE_NAME = str(process.env.AUTH_COOKIE_NAME) || "d365_ct";

// Media base for images (used by fixMediaUrl)
export const NEXT_PUBLIC_MEDIA_BASE = (
  str(process.env.NEXT_PUBLIC_MEDIA_BASE) ||
  MEDUSA_BASE_URL
).replace(/\/$/, "");

// Optional: site base (used by metadata generators)
export const NEXT_PUBLIC_BASE_URL = str(process.env.NEXT_PUBLIC_BASE_URL);
