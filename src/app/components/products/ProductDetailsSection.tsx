// src/app/components/products/ProductDetailsSection.tsx
"use client";

import DetailsTabs from "@/components/products/DetailsTabs";
import Highlights from "@/components/products/Highlights";
import SpecsTable from "@/components/products/SpecsTable";
import LegalDisclaimer from "@/components/products/LegalDisclaimer";
import LeafletManufacturerRow from "@/components/products/LeafletManufacturerRow";

type Composition = { api: string; strength?: string | null };

type Manufacturer = {
  name?: string | null;
  license?: string | null;
  address?: string | null;
};

type Props = {
  description?: string | null;
  highlights?: string[];

  benefits?: string[];
  suitableFor?: string[];
  directions?: string | null;
  composition?: Composition[];
  warnings?: string[];
  sideEffects?: string[];
  interactions?: string[];
  storage?: string | null;

  specs?: Record<string, string | number | null | undefined>;
  disclaimer?: string | null;
  className?: string;

  /** NEW: trust/compliance row inputs */
  leafletUrl?: string | null;
  manufacturer?: Manufacturer | null;
};

export default function ProductDetailsSection(props: Props) {
  const {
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
    className,
    leafletUrl,
    manufacturer,
  } = props;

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
          benefits={benefits}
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
