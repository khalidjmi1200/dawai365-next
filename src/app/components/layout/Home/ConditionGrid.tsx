// src/app/components/home/ConditionGrid.tsx
const items = [
  "Cold & Flu", "Pain Relief", "Allergy", "Diabetes Care",
  "Digestive Health", "Skin & Wound", "Eye & Ear", "Sexual Wellness",
];

export default function ConditionGrid({ title }: { title: string }) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-bold text-slate-900">{title}</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((name) => (
          <a
            key={name}
            href="#"
            className="rounded-xl border border-slate-200 bg-white p-4 hover:bg-slate-50"
          >
            <div className="h-24 rounded-lg bg-slate-100" />
            <div className="mt-3 text-sm font-semibold text-slate-900">{name}</div>
            <div className="text-xs text-slate-500">Explore products</div>
          </a>
        ))}
      </div>
    </section>
  );
}
