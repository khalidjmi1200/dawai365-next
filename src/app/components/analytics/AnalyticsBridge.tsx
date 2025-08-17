"use client";
import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { trackPageView } from "@/lib/analytics";

export default function AnalyticsBridge() {
  const pathname = usePathname();
  const search = useSearchParams();

  useEffect(() => {
    const q = search?.toString();
    trackPageView(q ? `${pathname}?${q}` : pathname || "/");
  }, [pathname, search]);

  return null;
}
