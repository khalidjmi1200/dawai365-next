"use client";
import { useAuthModal } from "./../../../app/contexts/auth-modal";

export default function AccountGuard({ children }: { children: React.ReactNode }) {
  // rename boolean to avoid confusion + grab the opener fn
  const { open: isAuthOpen, openLogin } = useAuthModal();

  const isLoggedIn = true; // TODO: replace with real auth check
  if (!isLoggedIn) {
    return (
      <div className="space-y-2">
        <p className="text-sm">You need to sign in to view this page.</p>
        <button
          className="rounded-md border px-3 py-1.5 text-sm"
          onClick={openLogin}   // ← call the function, not the boolean
        >
          Sign in
        </button>
      </div>
    );
  }
  return <>{children}</>;
}
