"use client";
import { useEffect, useState } from "react";
import { fetchDefaultRegionId } from "./../lib/medusa";

export function useRegionId() {
  const [regionId, setRegionId] = useState<string | null>(null);
  useEffect(() => { fetchDefaultRegionId().then(setRegionId); }, []);
  return regionId;
}