import AccountTabs from "./components/AccountTabs";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-3 text-xl font-semibold">Your account</h1>
      <AccountTabs />
      <div className="rounded-2xl border bg-white p-4">{children}</div>
    </div>
  );
}
