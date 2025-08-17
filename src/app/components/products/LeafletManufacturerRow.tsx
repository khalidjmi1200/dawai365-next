"use client";

import { FileText, Factory, ShieldCheck } from "lucide-react";

type Mfr = { name?: string | null; license?: string | null; address?: string | null };

export default function LeafletManufacturerRow({
  leafletUrl,
  manufacturer,
  className,
}: {
  leafletUrl?: string | null;
  manufacturer?: Mfr | null;
  className?: string;
}) {
  const items: Array<{ icon: React.ReactNode; label: string; href?: string }> = [];

  if (leafletUrl) {
    items.push({
      icon: <FileText className="h-4 w-4" />,
      label: "Patient leaflet (PDF)",
      href: leafletUrl,
    });
  }

  if (manufacturer?.name) {
    items.push({
      icon: <Factory className="h-4 w-4" />,
      label: `Manufacturer: ${manufacturer.name}`,
    });
  }

  if (manufacturer?.license) {
    items.push({
      icon: <ShieldCheck className="h-4 w-4" />,
      label: `License: ${manufacturer.license}`,
    });
  }

  if (!items.length) return null;

  return (
    <div
      className={[
        "flex flex-wrap items-center gap-2 sm:gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2",
        className || "",
      ].join(" ")}
    >
      {items.map((it, i) => (
        <div
          key={i}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-slate-800"
        >
          {it.icon}
          {it.href ? (
            <a
              href={it.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-emerald-700 hover:underline"
            >
              {it.label}
            </a>
          ) : (
            <span>{it.label}</span>
          )}
        </div>
      ))}
    </div>
  );
}
