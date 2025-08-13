// src/app/account/layout.tsx
import AccountTabs from "./components/AccountTabs";
import AccountGuard from "../components/account/AccountGuard";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-3 text-xl font-semibold">Your account</h1>
      <AccountTabs />

      {/* 👇 Guard wraps all account pages */}
      <AccountGuard showModal>
        <div className="rounded-2xl border bg-white p-4">{children}</div>
      </AccountGuard>
    </div>
  );
}
