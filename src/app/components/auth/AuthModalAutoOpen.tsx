// src/app/components/auth/AuthModalAutoOpen.tsx
"use client";

import { useEffect } from "react";
import { useSearchParams, usePathname, useRouter } from "next/navigation";
import { useAuthModal } from "../../../app/contexts/auth-modal";
import { useAuth } from "../../../app/contexts/auth-context";

export default function AuthModalAutoOpen() {
  const search = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { openLogin } = useAuthModal();
  const { setReturnTo } = useAuth();

  useEffect(() => {
    if (search.get("login") === "1") {
      const rt = search.get("returnTo");
      if (rt) setReturnTo(rt);
      openLogin?.();

      // Clean both params without pushing history
      const params = new URLSearchParams(search.toString());
      params.delete("login");
      params.delete("returnTo");
      router.replace(params.size ? `${pathname}?${params}` : pathname);
    }
  }, [search, pathname, router, openLogin, setReturnTo]);

  return null;
}
