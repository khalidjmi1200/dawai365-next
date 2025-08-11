// src/app/components/home/ProductsGrid.tsx
export default function ProductsGrid({ title }: { title: string }) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
        <a href="/products" className="text-sm text-emerald-700 hover:underline">View all</a>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-slate-200 bg-white p-3">
            <div className="aspect-[4/3] rounded-xl bg-slate-100" />
            <div className="mt-2 h-3 w-5/6 rounded bg-slate-100" />
            <div className="mt-2 h-3 w-1/2 rounded bg-slate-100" />
            <div className="mt-3 h-8 w-full rounded-lg bg-slate-200" />
          </div>
        ))}
      </div>
    </section>
  );
}
