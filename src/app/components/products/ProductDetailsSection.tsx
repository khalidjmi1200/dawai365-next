// src/app/components/products/ProductDetailsSection.tsx
"use client";

import DetailsTabs from "@/components/products/DetailsTabs";
import Highlights from "@/components/products/Highlights";
import SpecsTable from "@/components/products/SpecsTable";
import LegalDisclaimer from "@/components/products/LegalDisclaimer";
import LeafletManufacturerRow from "@/components/products/LeafletManufacturerRow";

type Composition = { api: string; strength?: string | null };
type Manufacturer = { name?: string | null; license?: string | null; address?: string | null };

type Props = {
  className?: string;

  // Content from API
  description?: string | null;

  // Top “Highlights” card (array of short bullets)
  highlights?: string[];

  // Tabs data
  benefits?: string[];                    // alias of highlights (if you want separate)
  suitableFor?: string[];                 // preferred camelCase (from product-service)
  directions?: string[] | string | null;  // allow array or string
  composition?: Composition[];
  warnings?: string[] | string | null;
  sideEffects?: string[] | string | null;
  interactions?: string[] | string | null;
  storage?: string | null;

  // Specs table + footer
  specs?: Record<string, string | number | null | undefined>;
  disclaimer?: string | null;

  // Trust/compliance row
  leafletUrl?: string | null;
  manufacturer?: Manufacturer | null;
};

export default function ProductDetailsSection({
  className,
  description,
  highlights,
  benefits,
  suitableFor,
  directions,
  composition,
  warnings,
  sideEffects,
  interactions,
  storage,
  specs,
  disclaimer,
  leafletUrl,
  manufacturer,
}: Props) {
  // Prefer explicit benefits if provided; else reuse highlights
  const effectiveBenefits = (benefits && benefits.length ? benefits : highlights) ?? [];

  return (
    <section className={["space-y-6", className].join(" ")}>
      {highlights && highlights.length > 0 && (
        <div className="rounded-2xl border bg-white p-5 sm:p-6 shadow-sm">
          <h2 className="text-base font-semibold mb-2">Highlights</h2>
          <Highlights items={highlights} />
        </div>
      )}

      {/* Trust & compliance row (leaflet PDF + manufacturer + license) */}
      <LeafletManufacturerRow
        leafletUrl={leafletUrl}
        manufacturer={manufacturer}
        className="rounded-xl"
      />

      <div className="rounded-2xl border bg-white p-5 sm:p-6 shadow-sm">
        <DetailsTabs
          description={description}
          benefits={effectiveBenefits}
          suitableFor={suitableFor}
          directions={directions}
          composition={composition}
          warnings={warnings}
          sideEffects={sideEffects}
          interactions={interactions}
          storage={storage}
          stickyHeader
        />
      </div>

      {specs && <SpecsTable specs={specs} />}

      <LegalDisclaimer text={disclaimer} />
    </section>
  );
}
