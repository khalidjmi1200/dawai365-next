import Link from "next/link";

const NAV = [
  { href: "/account/profile", label: "Profile" },
  { href: "/account/prescriptions", label: "Prescriptions" },
  { href: "/account/addresses", label: "Addresses" },
  { href: "/account/orders", label: "Orders" },
  { href: "/account/change-password", label: "Change password" },
];

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[220px,1fr]">
        <aside className="rounded-xl border bg-white p-4">
          <h2 className="mb-2 text-sm font-semibold text-slate-700">Your account</h2>
          <nav className="flex flex-col gap-1">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="rounded-md px-3 py-2 text-sm hover:bg-gray-50">
                {n.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="rounded-xl border bg-white p-4">{children}</main>
      </div>
    </div>
  );
}
