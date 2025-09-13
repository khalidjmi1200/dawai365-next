// app/components/layout/footer.tsx
import Link from "next/link";
import { FOOTER_COLUMNS, FOOTER_BOTTOM_LINKS } from "@/lib/nav";
import { SITE_INFO } from "@/lib/site";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-neutral-900 text-neutral-300 mt-12">
      <div className="container mx-auto px-4 sm:px-6 py-10">
        {/* Top: brand + address + columns */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-8 pb-8 border-b border-neutral-800">
          {/* Brand + Address */}
          <div className="max-w-md space-y-3">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="text-white text-xl font-extrabold">{SITE_INFO.name}</span>
            </Link>
            <p className="text-sm text-neutral-400">
              Licensed pharmacy. Genuine medicines, secure checkout, and fast delivery.
            </p>
            <address className="not-italic text-sm text-neutral-400 leading-relaxed">
              {SITE_INFO.addressLines.map((l) => (<div key={l}>{l}</div>))}
              <div className="mt-2">
                <a className="underline hover:text-white" href={`tel:${SITE_INFO.phone.replace(/\s+/g,"")}`}>
                  {SITE_INFO.phone}
                </a>{" · "}
                <a className="underline hover:text-white" href={`mailto:${SITE_INFO.email}`}>
                  {SITE_INFO.email}
                </a>
              </div>
              {SITE_INFO.hours && <div className="mt-1">Hours: {SITE_INFO.hours}</div>}
            </address>
          </div>

          {/* Columns: hide the 'Policies' column on small screens to avoid duplication */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-8 w-full md:w-auto">
            {FOOTER_COLUMNS.map((col) => (
              <div
                key={col.title}
                className={col.title === "Policies" ? "hidden md:block" : ""}
              >
                <h3 className="mb-2 font-semibold text-white">{col.title}</h3>
                <ul className="space-y-1 text-sm">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="hover:text-white">{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pt-6">
          <p className="text-xs text-neutral-500">
            © {year} {SITE_INFO.name}. All rights reserved.
          </p>

          {/* On mobile, show Policies shortcuts here; hidden on md+ to avoid duplicates */}
          <nav className="text-xs text-neutral-400 md:hidden" aria-label="Policies">
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              {FOOTER_BOTTOM_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-white">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
