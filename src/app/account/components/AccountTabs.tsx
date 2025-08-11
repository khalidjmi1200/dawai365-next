"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

const TABS = [
  { href: "/account/profile", label: "Profile" },
  { href: "/account/addresses", label: "Addresses" },
  { href: "/account/orders", label: "Orders" },
  { href: "/account/prescriptions", label: "Prescriptions" },
  { href: "/account/change-password", label: "Security" },
];

export default function AccountTabs() {
  const pathname = usePathname();
  const router = useRouter();
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // auto-scroll active tab into view on mobile
    const active = listRef.current?.querySelector('[aria-selected="true"]') as HTMLElement | null;
    active?.scrollIntoView({ inline: "center", behavior: "smooth", block: "nearest" });
  }, [pathname]);

  return (
    <div className="mb-4">
      <div
        ref={listRef}
        role="tablist"
        aria-label="Account sections"
        className="flex gap-2 overflow-x-auto rounded-xl border bg-white p-2"
      >
        {TABS.map((t) => {
          const selected = pathname === t.href || pathname?.startsWith(t.href + "/");
          return (
            <button
              key={t.href}
              role="tab"
              aria-selected={selected}
              onClick={() => router.push(t.href)}
              className={[
                "whitespace-nowrap rounded-lg px-3 py-1.5 text-sm focus:outline-none focus-visible:ring-2",
                selected ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100",
              ].join(" ")}
            >
              {t.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
