import Link from "next/link";

const conditions = [
  { name: "Cold & Flu", slug: "cold-flu" },
  { name: "Diabetes", slug: "diabetes" },
  { name: "Heart Health", slug: "heart" },
  { name: "Pain Relief", slug: "pain" },
  { name: "Skin Care", slug: "skin" },
  { name: "Women’s Health", slug: "women" },
];

export default function ConditionGrid({ title = "Shop by condition" }: { title?: string }) {
  return (
    <section>
      <div className="flex items-end justify-between mb-3">
        <h2 className="text-lg md:text-xl font-bold">{title}</h2>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
        {conditions.map((c) => (
          <Link
            key={c.slug}
            href={`/conditions/${c.slug}`}
            className="rounded-2xl border bg-white p-4 text-center hover:shadow-sm"
          >
            <div className="text-sm font-semibold">{c.name}</div>
            <div className="text-xs text-slate-600 mt-1">Explore</div>
          </Link>
        ))}
      </div>
    </section>
  );
}
