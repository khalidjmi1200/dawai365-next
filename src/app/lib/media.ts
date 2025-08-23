// src/lib/media.ts
import { NEXT_PUBLIC_MEDIA_BASE } from "@/lib/env";

// Normalize localhost file URLs to your Render host (avoid mixed content / 404)
export function fixMediaUrl(u?: string | null) {
  if (!u) return "";
  return u.replace(/^http:\/\/localhost:9000/i, NEXT_PUBLIC_MEDIA_BASE || "https://medical-store-b33q.onrender.com");
}
