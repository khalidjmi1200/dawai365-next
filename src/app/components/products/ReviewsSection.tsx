// src/app/components/products/ReviewsSection.tsx
"use client";

import Stars from "@/components/ui/Stars";
import type { UIRating } from "@/types/product";

export default function ReviewsSection({ rating }: { rating: UIRating | null }) {
    const value = rating?.value ?? null;
    const count = rating?.count ?? 0;

    return (
        <section id="reviews" className="rounded-2xl border bg-white p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold">Customer Reviews</h2>
                    {typeof value === "number" && (
                        <div className="inline-flex items-center gap-1 text-sm text-amber-700">
                            <Stars value={value} size={16} />
                            <span className="font-medium">{value.toFixed(1)}</span>
                            <span className="text-slate-500">({count})</span>
                        </div>
                    )}
                </div>

                <a
                    href="/account/orders"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
                >
                    Write a review
                </a>
            </div>

            {/* Placeholder; wire your review list later */}
            <div className="mt-4 text-sm text-slate-600">
                {count > 0 ? "Reviews will appear here." : "No reviews yet. Be the first!"}
            </div>
        </section>
    );
}
