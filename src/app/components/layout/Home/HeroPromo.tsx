// src/app/components/home/HeroPromo.tsx
export default function HeroPromo() {
  return (
    <section className="bg-gradient-to-r from-emerald-50 to-white">
      <div className="container mx-auto px-4 sm:px-6 py-8 md:py-10">
        <div className="grid gap-6 md:grid-cols-[1.1fr,0.9fr] items-center">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
              Your trusted online pharmacy — fast delivery, genuine medicines.
            </h1>
            <p className="mt-2 text-slate-600">
              MOHAP/DHA compliant. Secure payments. Friendly support.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-white text-sm font-semibold">
              Free delivery over ₹100 • Use code <span className="bg-white/15 rounded px-1.5">FIRST20</span>
            </div>
          </div>

          {/* right: big soft card placeholder */}
          <div className="rounded-2xl border border-emerald-100 bg-white p-4 md:p-6 shadow-sm">
            <div className="grid grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-slate-200 p-3">
                  <div className="aspect-[4/3] rounded-lg bg-slate-100" />
                  <div className="mt-2 h-3 w-3/4 rounded bg-slate-100" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
