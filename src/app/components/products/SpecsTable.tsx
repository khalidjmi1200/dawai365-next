// src/app/components/products/SpecsTable.tsx
"use client";

type KV = Record<string, string | number | null | undefined>;

export default function SpecsTable({ specs }: { specs: KV }) {
  const entries = Object.entries(specs).filter(([, v]) => v != null && String(v).trim() !== "");
  if (entries.length === 0) return null;

  return (
    <div className="rounded-2xl border bg-white p-4 sm:p-5 shadow-sm">
      <h3 className="text-sm font-semibold mb-3">Product Specifications</h3>

      {/* Dense grid of tiles */}
      <div className="grid gap-2 sm:gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map(([k, v]) => (
          <div
            key={k}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
          >
            <div className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
              {k}
            </div>
            <div className="text-sm text-slate-900 mt-0.5">{String(v)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
