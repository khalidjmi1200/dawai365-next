import Link from "next/link";

type Tile = { title: string; href: string; accent?: string; note?: string };

export default function PromoGrid({
  tiles = [
    { title: "Up to 30% off Dermocosmetics", href: "/category/skin-care", accent: "bg-rose-600" },
    { title: "Diabetes Care Essentials", href: "/category/chronic-care-(diabetes,-bp)", accent: "bg-sky-600" },
    { title: "Vitamins & Minerals", href: "/category/vitamins-&-minerals", accent: "bg-amber-600" },
  ],
}: { tiles?: Tile[] }) {
  return (
    <section className="bg-transparent">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="grid gap-3 sm:gap-4 grid-cols-2 md:grid-cols-3">
          {tiles.map((t, i) => (
            <Link
              key={i}
              href={t.href}
              className="group rounded-2xl border border-slate-200 bg-white p-4 hover:border-slate-300"
            >
              <div className="flex items-center gap-3">
                <div className={`h-9 w-9 rounded-xl ${t.accent ?? "bg-emerald-600"}`} />
                <div className="text-sm font-semibold text-slate-900 group-hover:underline">
                  {t.title}
                </div>
              </div>
              {t.note && <p className="mt-2 text-xs text-slate-500">{t.note}</p>}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
