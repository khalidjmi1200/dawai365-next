// src/app/components/auth/AuthModalAutoOpen.tsx
"use client";

import { useEffect } from "react";
import { useSearchParams, usePathname, useRouter } from "next/navigation";
import { useAuthModal } from "../../../app/contexts/auth-modal";

export default function AuthModalAutoOpen() {
  const search = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { openLogin } = useAuthModal();

  useEffect(() => {
    if (search.get("login") === "1") {
      openLogin?.();
      // Clean the URL (remove ?login=1) without adding a new history entry
      const params = new URLSearchParams(search.toString());
      params.delete("login");
      router.replace(params.size ? `${pathname}?${params}` : pathname);
    }
  }, [search, pathname, router, openLogin]);

  return null;
}
