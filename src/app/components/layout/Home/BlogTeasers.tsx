// src/app/components/home/BlogTeasers.tsx
export default function BlogTeasers() {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">Health Tips</h2>
        <a href="/blog" className="text-sm text-emerald-700 hover:underline">View all</a>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <article key={i} className="rounded-2xl border border-slate-200 bg-white p-3">
            <div className="aspect-[16/9] rounded-xl bg-slate-100" />
            <div className="mt-3 h-4 w-4/5 rounded bg-slate-100" />
            <div className="mt-2 h-3 w-3/5 rounded bg-slate-100" />
          </article>
        ))}
      </div>
    </section>
  );
}
