// src/app/components/products/DetailsTabs.tsx
"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Props = {
  description?: string | null;
  benefits?: string[];         // bullets
  suitableFor?: string[];      // chips
  directions?: string | null;
  composition?: { api: string; strength?: string | null }[];
  warnings?: string[];
  sideEffects?: string[];
  interactions?: string[];
  storage?: string | null;
  className?: string;
};

function SectionList({ items }: { items?: string[] }) {
  if (!items || items.length === 0) return null;
  return (
    <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
      {items.map((t, i) => <li key={i}>{t}</li>)}
    </ul>
  );
}

function Chips({ items }: { items?: string[] }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((t, i) => (
        <span
          key={i}
          className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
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
}: Props) {
  const has = {
    overview: !!(description && description.trim()),
    benefits: !!(benefits && benefits.length),
    suitable: !!(suitableFor && suitableFor.length),
    directions: !!(directions && directions.trim()),
    composition: !!(composition && composition.length),
    warnings: !!(warnings && warnings.length),
    sideEffects: !!(sideEffects && sideEffects.length),
    interactions: !!(interactions && interactions.length),
    storage: !!(storage && storage.trim()),
  };

  // If only Overview exists, keep it simple
  const anyExtra =
    has.benefits || has.suitable || has.directions || has.composition ||
    has.warnings || has.sideEffects || has.interactions || has.storage;

  if (!has.overview && !anyExtra) return null;

  return (
    <div className={className}>
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="flex w-full flex-wrap gap-2 justify-start">
          {has.overview && <TabsTrigger value="overview">Overview</TabsTrigger>}
          {has.benefits && <TabsTrigger value="benefits">Benefits</TabsTrigger>}
          {has.suitable && <TabsTrigger value="suitable">Suitable For</TabsTrigger>}
          {has.directions && <TabsTrigger value="directions">How to use</TabsTrigger>}
          {has.composition && <TabsTrigger value="composition">Ingredients</TabsTrigger>}
          {has.warnings && <TabsTrigger value="warnings">Warnings</TabsTrigger>}
          {has.sideEffects && <TabsTrigger value="sideEffects">Side effects</TabsTrigger>}
          {has.interactions && <TabsTrigger value="interactions">Interactions</TabsTrigger>}
          {has.storage && <TabsTrigger value="storage">Storage</TabsTrigger>}
        </TabsList>

        {has.overview && (
          <TabsContent value="overview" className="mt-4">
            <h2 className="text-base font-semibold mb-2">Product Overview</h2>
            <div className="prose prose-slate max-w-none text-sm leading-6 [&_p]:my-2">
              <p>{description}</p>
            </div>
          </TabsContent>
        )}

        {has.benefits && (
          <TabsContent value="benefits" className="mt-4">
            <h3 className="text-sm font-semibold mb-2">Benefits</h3>
            <SectionList items={benefits} />
          </TabsContent>
        )}

        {has.suitable && (
          <TabsContent value="suitable" className="mt-4">
            <h3 className="text-sm font-semibold mb-2">Suitable For</h3>
            <Chips items={suitableFor} />
          </TabsContent>
        )}

        {has.directions && (
          <TabsContent value="directions" className="mt-4">
            <h3 className="text-sm font-semibold mb-2">How to use</h3>
            <p className="text-sm text-slate-700 whitespace-pre-line">{directions}</p>
          </TabsContent>
        )}

        {has.composition && (
          <TabsContent value="composition" className="mt-4">
            <h3 className="text-sm font-semibold mb-2">Ingredients</h3>
            <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
              {composition!.map((c, i) => (
                <li key={i}>
                  {c.api}{c.strength ? ` — ${c.strength}` : ""}
                </li>
              ))}
            </ul>
          </TabsContent>
        )}

        {has.warnings && (
          <TabsContent value="warnings" className="mt-4">
            <h3 className="text-sm font-semibold mb-2">Warnings & Precautions</h3>
            <SectionList items={warnings} />
          </TabsContent>
        )}

        {has.sideEffects && (
          <TabsContent value="sideEffects" className="mt-4">
            <h3 className="text-sm font-semibold mb-2">Possible Side Effects</h3>
            <SectionList items={sideEffects} />
          </TabsContent>
        )}

        {has.interactions && (
          <TabsContent value="interactions" className="mt-4">
            <h3 className="text-sm font-semibold mb-2">Drug Interactions</h3>
            <SectionList items={interactions} />
          </TabsContent>
        )}

        {has.storage && (
          <TabsContent value="storage" className="mt-4">
            <h3 className="text-sm font-semibold mb-2">Storage</h3>
            <p className="text-sm text-slate-700">{storage}</p>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
