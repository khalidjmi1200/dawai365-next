const RAW = (process.env.NEXT_PUBLIC_MEDUSA_API_URL || "").replace(/\/$/, "");
export const MEDUSA_BASE_URL = RAW.replace(/\/store$/, "");      // e.g. http://localhost:9000
export const MEDUSA_STORE_URL = `${MEDUSA_BASE_URL}/store`;
export const MEDUSA_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || "";

// NEW: server-only auth URL (falls back to NEXT_PUBLIC for dev)
export const MEDUSA_AUTH_URL =
  (process.env.MEDUSA_AUTH_URL || process.env.NEXT_PUBLIC_MEDUSA_AUTH_URL || `${MEDUSA_BASE_URL}/auth`).replace(/\/$/, "");

// NEW: cookie name (override in .env if you want)
export const AUTH_COOKIE_NAME = process.env.AUTH_COOKIE_NAME || "d365_ct";
