// src/app/lib/env.ts
const RAW = (process.env.NEXT_PUBLIC_MEDUSA_API_URL || "").replace(/\/$/, "");
export const MEDUSA_BASE_URL = RAW.replace(/\/store$/, ""); // strip trailing /store if present
export const MEDUSA_STORE_URL = `${MEDUSA_BASE_URL}/store`;
export const MEDUSA_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || "";
