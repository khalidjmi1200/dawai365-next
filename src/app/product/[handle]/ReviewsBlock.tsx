import Stars from "./../../../app/components/ui/Stars";

const BARS = [
  { label: "5★", value: 31 },
  { label: "4★", value: 3 },
  { label: "3★", value: 0 },
  { label: "2★", value: 0 },
  { label: "1★", value: 1 },
];

export default function ReviewsBlock() {
  const total = BARS.reduce((a, b) => a + b.value, 0);
  const avg = ((5 * 31 + 4 * 3 + 1 * 1) / total).toFixed(1);

  return (
    <section className="rounded-2xl border p-5">
      <h2 className="text-base font-semibold">Customer Reviews</h2>

      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        {/* left: summary */}
        <div>
          <div className="text-3xl font-semibold">
            {avg} <span className="text-gray-400 text-xl">/ 5</span>
          </div>
          <div className="mt-1">
            <Stars value={Number(avg)} count={total} />
          </div>

          <div className="mt-4 space-y-2">
            {BARS.map((b) => {
              const pct = Math.round((b.value / total) * 100);
              return (
                <div key={b.label} className="flex items-center gap-3 text-sm">
                  <div className="w-8 text-gray-600">{b.label}</div>
                  <div className="h-2 flex-1 rounded bg-gray-100 overflow-hidden">
                    <div className="h-full bg-emerald-500" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="w-10 text-right text-gray-600">{b.value}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* right: sample reviews */}
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <article key={i} className="rounded-xl border p-3">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-gray-800">Anonymous</div>
                <div className="text-xs text-gray-500">Jul {12 + i}, 2025</div>
              </div>
              <div className="mt-1">
                <Stars value={5 - (i === 2 ? 1 : 0)} size={14} />
              </div>
              <p className="mt-1 text-sm text-gray-700">No comment</p>
            </article>
          ))}
        </div>
      </div>

      <div className="mt-4 flex justify-center">
        <button className="rounded-xl border bg-gray-50 px-4 py-2 text-sm font-semibold hover:bg-gray-100">
          View All Reviews
        </button>
      </div>
    </section>
  );
}
