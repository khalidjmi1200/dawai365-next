"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Props = {
  description?: string | null;
  benefits?: string[]; // from product_extra.highlights
  suitableFor?: string[];
  directions?: string[] | string | null;   // allow array or string
  composition?: { api: string; strength?: string | null }[];
  warnings?: string[] | string | null;     // allow array or string
  sideEffects?: string[] | string | null;  // allow array or string
  interactions?: string[] | string | null; // allow array or string
  storage?: string | null;
  className?: string;
  /** Make the tabs row stick while scrolling long content (desktop-friendly) */
  stickyHeader?: boolean;
};

function toList(v?: string[] | string | null): string[] {
  if (!v) return [];
  return Array.isArray(v) ? v : [v];
}

function SectionList({ items }: { items?: string[] }) {
  if (!items?.length) return null;
  return (
    <ul className="list-disc pl-5 space-y-1 text-[13px] leading-6 text-slate-700">
      {items.map((t, i) => <li key={i}>{t}</li>)}
    </ul>
  );
}

function Chips({ items }: { items?: string[] }) {
  if (!items?.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((t, i) => (
        <span
          key={i}
          className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[12px] font-medium text-slate-700"
        >
          {t}
        </span>
      ))}
    </div>
  );
}

export default function DetailsTabs({
  description,
  benefits,
  suitableFor,
  directions,
  composition,
  warnings,
  sideEffects,
  interactions,
  storage,
  className,
  stickyHeader = true,
}: Props) {
  // Coerce any string-or-array props into arrays
  const dirList  = toList(directions);
  const warnList = toList(warnings);
  const seList   = toList(sideEffects);
  const intList  = toList(interactions);

  const has = {
    overview: !!(description && description.trim()),
    benefits: !!benefits?.length,
    suitable: !!suitableFor?.length,
    directions: dirList.length > 0,
    composition: !!composition?.length,
    warnings: warnList.length > 0,
    sideEffects: seList.length > 0,
    interactions: intList.length > 0,
    storage: !!(storage && (storage as any).trim?.()),
  };

  if (!Object.values(has).some(Boolean)) return null;

  return (
    <div className={className}>
      <Tabs defaultValue={has.overview ? "overview" : (has.directions ? "directions" : "composition")} className="w-full">
        {/* Tabs row — compact, left-aligned; optionally sticky */}
        {stickyHeader ? (
          <div className="sticky top-[calc(var(--sticky-top,96px)+8px)] z-10 rounded-xl border border-slate-200 bg-white/80 p-1 backdrop-blur supports-[backdrop-filter]:bg-white/60">
            <TabsList className="flex w-full flex-wrap justify-start gap-2">
              {has.overview && <TabsTrigger className="px-3 py-1.5 text-sm" value="overview">Overview</TabsTrigger>}
              {has.benefits && <TabsTrigger className="px-3 py-1.5 text-sm" value="benefits">Benefits</TabsTrigger>}
              {has.suitable && <TabsTrigger className="px-3 py-1.5 text-sm" value="suitable">Suitable For</TabsTrigger>}
              {has.directions && <TabsTrigger className="px-3 py-1.5 text-sm" value="directions">How to use</TabsTrigger>}
              {has.composition && <TabsTrigger className="px-3 py-1.5 text-sm" value="composition">Ingredients</TabsTrigger>}
              {has.warnings && <TabsTrigger className="px-3 py-1.5 text-sm" value="warnings">Warnings</TabsTrigger>}
              {has.sideEffects && <TabsTrigger className="px-3 py-1.5 text-sm" value="sideEffects">Side effects</TabsTrigger>}
              {has.interactions && <TabsTrigger className="px-3 py-1.5 text-sm" value="interactions">Interactions</TabsTrigger>}
              {has.storage && <TabsTrigger className="px-3 py-1.5 text-sm" value="storage">Storage</TabsTrigger>}
            </TabsList>
          </div>
        ) : (
          <TabsList className="flex w-full flex-wrap justify-start gap-2">
            {has.overview && <TabsTrigger className="px-3 py-1.5 text-sm" value="overview">Overview</TabsTrigger>}
            {has.benefits && <TabsTrigger className="px-3 py-1.5 text-sm" value="benefits">Benefits</TabsTrigger>}
            {has.suitable && <TabsTrigger className="px-3 py-1.5 text-sm" value="suitable">Suitable For</TabsTrigger>}
            {has.directions && <TabsTrigger className="px-3 py-1.5 text-sm" value="directions">How to use</TabsTrigger>}
            {has.composition && <TabsTrigger className="px-3 py-1.5 text-sm" value="composition">Ingredients</TabsTrigger>}
            {has.warnings && <TabsTrigger className="px-3 py-1.5 text-sm" value="warnings">Warnings</TabsTrigger>}
            {has.sideEffects && <TabsTrigger className="px-3 py-1.5 text-sm" value="sideEffects">Side effects</TabsTrigger>}
            {has.interactions && <TabsTrigger className="px-3 py-1.5 text-sm" value="interactions">Interactions</TabsTrigger>}
            {has.storage && <TabsTrigger className="px-3 py-1.5 text-sm" value="storage">Storage</TabsTrigger>}
          </TabsList>
        )}

        {has.overview && (
          <TabsContent value="overview" className="mt-4">
            <h2 className="text-sm font-semibold mb-1.5">Product Overview</h2>
            <div className="prose prose-slate max-w-none text-[13px] leading-6 [&_p]:my-2">
              <p>{description}</p>
            </div>
          </TabsContent>
        )}

        {has.benefits && (
          <TabsContent value="benefits" className="mt-4">
            <h3 className="text-sm font-semibold mb-1.5">Benefits</h3>
            <SectionList items={benefits} />
          </TabsContent>
        )}

        {has.suitable && (
          <TabsContent value="suitable" className="mt-4">
            <h3 className="text-sm font-semibold mb-1.5">Suitable For</h3>
            <Chips items={suitableFor} />
          </TabsContent>
        )}

        {has.directions && (
          <TabsContent value="directions" className="mt-4">
            <h3 className="text-sm font-semibold mb-1.5">How to use</h3>
            <SectionList items={dirList} />
          </TabsContent>
        )}

        {has.composition && (
          <TabsContent value="composition" className="mt-4">
            <h3 className="text-sm font-semibold mb-1.5">Ingredients</h3>
            <ul className="list-disc pl-5 space-y-1 text-[13px] leading-6 text-slate-700">
              {composition!.map((c, i) => (
                <li key={i}>{c.api}{c.strength ? ` — ${c.strength}` : ""}</li>
              ))}
            </ul>
          </TabsContent>
        )}

        {has.warnings && (
          <TabsContent value="warnings" className="mt-4">
            <h3 className="text-sm font-semibold mb-1.5">Warnings & Precautions</h3>
            <SectionList items={warnList} />
          </TabsContent>
        )}

        {has.sideEffects && (
          <TabsContent value="sideEffects" className="mt-4">
            <h3 className="text-sm font-semibold mb-1.5">Possible Side Effects</h3>
            <SectionList items={seList} />
          </TabsContent>
        )}

        {has.interactions && (
          <TabsContent value="interactions" className="mt-4">
            <h3 className="text-sm font-semibold mb-1.5">Drug Interactions</h3>
            <SectionList items={intList} />
          </TabsContent>
        )}

        {has.storage && (
          <TabsContent value="storage" className="mt-4">
            <h3 className="text-sm font-semibold mb-1.5">Storage</h3>
            <p className="text-[13px] leading-6 text-slate-700">{storage}</p>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
