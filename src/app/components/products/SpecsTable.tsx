// src/app/components/products/SpecsTable.tsx
"use client";

type KV = Record<string, string | number | null | undefined>;

export default function SpecsTable({ specs }: { specs: KV }) {
  const entries = Object.entries(specs).filter(([, v]) => v != null && String(v).trim() !== "");
  if (entries.length === 0) return null;
  return (
    <div className="rounded-2xl border bg-white p-4 sm:p-5 shadow-sm">
      <h3 className="text-sm font-semibold mb-3">Product Specifications</h3>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
        {entries.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[9rem_1fr] gap-3">
            <dt className="text-slate-500">{k}</dt>
            <dd className="text-slate-800">{String(v)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
