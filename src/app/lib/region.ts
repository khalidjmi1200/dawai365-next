// src/app/lib/region.ts
import { storeApi } from "./medusa-core";

let _defaultRegionId: string | null = null;
const ENV_DEFAULT = process.env.NEXT_PUBLIC_MEDUSA_DEFAULT_REGION_ID || "";

export async function getDefaultRegionId(): Promise<string | null> {
  if (_defaultRegionId) return _defaultRegionId;
  if (ENV_DEFAULT) {
    _defaultRegionId = ENV_DEFAULT;
    return _defaultRegionId;
  }
  const { data } = await storeApi.get("/regions");
  _defaultRegionId = data?.regions?.[0]?.id || null;
  return _defaultRegionId;
}
