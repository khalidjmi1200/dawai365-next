"use client";
import Stars from "@/components/ui/Stars";

export default function ReviewsSection({
  rating,
  className,
}: {
  rating?: { value: number; count: number } | null;
  className?: string;
}) {
  return (
    <section id="reviews" className={["rounded-2xl border bg-white p-5 sm:p-6 shadow-sm", className].join(" ")}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold">Customer Reviews</h2>
          {rating?.value != null && (
            <div className="inline-flex items-center gap-2 text-sm text-amber-700">
              <Stars value={rating.value} size={16} />
              <span>{rating.value.toFixed(1)} · {rating.count || 0} reviews</span>
            </div>
          )}
        </div>
        <a href="/account/orders" className="text-sm font-semibold text-emerald-700 hover:underline">
          Write a review
        </a>
      </div>

      {/* Placeholder list (replace with real reviews later) */}
      <div className="mt-4 text-sm text-slate-600">
        Reviews will appear here after verification.
      </div>
    </section>
  );
}
