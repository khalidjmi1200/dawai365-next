// src/components/products/ReviewsSection.tsx
"use client";

import Stars from "@/components/ui/Stars";

export default function ReviewsSection({
  rating,
}: {
  rating: { value: number; count: number } | null;
}) {
  const value = rating?.value ?? null;
  const count = rating?.count ?? 0;

  return (
    <section id="reviews" className="rounded-2xl border bg-white p-5 sm:p-6 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold">Customer Reviews</h2>
        {typeof value === "number" && (
          <div className="flex items-center gap-2 text-sm text-amber-700">
            <Stars value={value} size={16} />
            <span>{value.toFixed(1)} · {count} review{count === 1 ? "" : "s"}</span>
          </div>
        )}
      </div>

      {/* TODO: hook to your real reviews API */}
      <div className="mt-4 text-sm text-slate-600">
        Reviews coming soon. Purchased this product? <a className="underline" href="/account/orders">Leave a review</a>.
      </div>
    </section>
  );
}
