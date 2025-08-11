// src/app/components/home/BrandsStrip.tsx
export default function BrandsStrip() {
  return (
    <section>
      <h2 className="mb-3 text-lg font-bold text-slate-900">Top Brands</h2>
      <div className="no-scrollbar -mx-2 flex gap-4 overflow-x-auto py-2">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="shrink-0 h-14 w-28 rounded-xl border border-slate-200 bg-white p-2">
            <div className="h-full w-full rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </section>
  );
}
