// src/lib/env.ts

function read(name: string, fallback?: string) {
  const v = process.env[name] ?? fallback ?? "";
  if (!v && process.env.NODE_ENV === "production") {
    // Throw in prod so misconfig doesn't silently 500
    throw new Error(`Missing required env: ${name}`);
  }
  return v.trim();
}

/** Canonical server-side base(s) */
const RAW_STORE =
  read("MEDUSA_STORE_URL") || read("NEXT_PUBLIC_MEDUSA_API_URL"); // allow dev fallback

// e.g. https://medical-store-b33q.onrender.com/store  (no trailing slash)
export const MEDUSA_STORE_URL = (RAW_STORE || "").replace(/\/$/, "");

// e.g. https://medical-store-b33q.onrender.com  (strip /store)
export const MEDUSA_BASE_URL = MEDUSA_STORE_URL.replace(/\/store$/, "");

// Keys
export const MEDUSA_PUBLISHABLE_KEY =
  read("MEDUSA_PUBLISHABLE_KEY") || read("NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY");

/** Auth base (server); fallback for dev */
export const MEDUSA_AUTH_URL = (
  read("MEDUSA_AUTH_URL") ||
  read("NEXT_PUBLIC_MEDUSA_AUTH_URL") ||
  (MEDUSA_BASE_URL ? `${MEDUSA_BASE_URL}/auth` : "")
).replace(/\/$/, "");

/** Cookie name */
export const AUTH_COOKIE_NAME = read("AUTH_COOKIE_NAME") || "d365_ct";

/** Optional client mirrors (only if you really need them in browser code) */
export const NEXT_PUBLIC_MEDIA_BASE =
  read("NEXT_PUBLIC_MEDIA_BASE") || (MEDUSA_BASE_URL ? MEDUSA_BASE_URL : "");
