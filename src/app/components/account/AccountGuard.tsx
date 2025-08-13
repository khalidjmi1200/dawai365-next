// src/app/components/account/AccountGuard.tsx
"use client";

import { useEffect } from "react";
import { useAuth } from "../../contexts/auth-context";
import { useAuthModal } from "../../contexts/auth-modal";
import { usePathname, useRouter } from "next/navigation";

type Props = {
  children: React.ReactNode;
  /** show login modal on the same page instead of navigating */
  showModal?: boolean;
  /** if provided, redirect unauthenticated users here (e.g., "/") */
  redirectTo?: string;
};

export default function AccountGuard({
  children,
  showModal = true,
  redirectTo,
}: Props) {
  const { status, setReturnTo } = useAuth();
  const { openLogin } = useAuthModal();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      // 1) remember where we wanted to go
      setReturnTo(pathname || "/account");

      // 2) either open the modal in-place OR redirect to another page
      if (redirectTo) {
        const url = new URL(redirectTo, window.location.origin);
        url.searchParams.set("login", "1"); // signal to auto-open modal on the target page
        router.replace(url.pathname + url.search);
      } else if (showModal) {
        openLogin?.();
      }
    }
  }, [status, showModal, redirectTo, pathname, router, openLogin, setReturnTo]);

  // loading shimmer to avoid content flash
  if (status === "idle" || status === "loading") {
    return <div className="rounded-2xl border bg-white p-4 h-24 animate-pulse" />;
  }

  if (status === "unauthenticated") {
    // inline fallback in case user closes the modal or JS is slow
    return (
      <div className="rounded-2xl border bg-white p-4">
        <p className="text-sm">Please sign in to access your account.</p>
        <button
          className="mt-2 rounded-md border px-3 py-1.5 text-sm"
          onClick={() => openLogin?.()}
        >
          Sign in
        </button>
      </div>
    );
  }

  return <>{children}</>;
}
