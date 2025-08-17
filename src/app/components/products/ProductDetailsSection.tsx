// src/app/components/products/ProductDetailsSection.tsx
"use client";

import DetailsTabs from "@/components/products/DetailsTabs";
import Highlights from "@/components/products/Highlights";
import SpecsTable from "@/components/products/SpecsTable";
import LegalDisclaimer from "@/components/products/LegalDisclaimer";

type Composition = { api: string; strength?: string | null };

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
};

export default function ProductDetailsSection(props: Props) {
    const {
        description, highlights,
        benefits, suitableFor, directions, composition, warnings, sideEffects, interactions, storage,
        specs, disclaimer, className,
    } = props;

    return (
        <section className={["space-y-5", className].join(" ")}>
            {highlights && highlights.length > 0 && (
                <div className="rounded-2xl border bg-white p-5 sm:p-6 shadow-sm">
                    <h2 className="text-base font-semibold mb-2">Highlights</h2>
                    <Highlights items={highlights} />
                </div>
            )}

            {/* ⬇️ No more big min-height */}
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
                />
            </div>

            {specs && <SpecsTable specs={specs} />}

            <LegalDisclaimer text={disclaimer} />
        </section>
    );
}
