// src/app/components/account/AccountGuard.tsx
"use client";

import { useEffect } from "react";
import { useAuth } from "../../contexts/auth-context";
import { useAuthModal } from "../../contexts/auth-modal";
import { usePathname, useRouter } from "next/navigation";

type Props = {
  children: React.ReactNode;
  /** show login modal instead of navigating */
  showModal?: boolean;
  /** if provided, redirect unauthenticated users here (e.g., "/") */
  redirectTo?: string;
};

export default function AccountGuard({
  children,
  showModal = true,
  redirectTo,
}: Props) {
  const { status } = useAuth(); // "idle" | "loading" | "authenticated" | "unauthenticated"
  const { openLogin } = useAuthModal();
  const pathname = usePathname();
  const router = useRouter();

  // kick the modal or redirect on unauth
  useEffect(() => {
    if (status === "unauthenticated") {
      if (showModal && openLogin) {
        openLogin(); // you can enhance openLogin to accept { returnTo: pathname }
      } else if (redirectTo) {
        router.replace(`${redirectTo}?returnTo=${encodeURIComponent(pathname)}`);
      }
    }
  }, [status, showModal, openLogin, redirectTo, pathname, router]);

  // loading shimmer to avoid content flash
  if (status === "idle" || status === "loading") {
    return <div className="rounded-2xl border bg-white p-4 h-24 animate-pulse" />;
  }

  if (status === "unauthenticated") {
    // inline fallback in case the modal was closed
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
