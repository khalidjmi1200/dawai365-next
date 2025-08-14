"use client";

import { useState } from "react";
import { Heart } from "lucide-react";

type Variant = { id: string; title: string };
type Props = {
  price: number;
  mrp?: number;
  rxRequired?: boolean;
  pack?: string;
  variants?: Variant[];
  title: string;
};

const f = (n: number) => `₹${(n / 100).toFixed(2)}`;

export default function BuyBoxClient({
  price,
  mrp,
  rxRequired,
  pack,
  variants = [],
  title,
}: Props) {
  const [qty, setQty] = useState(1);
  const [selected, setSelected] = useState<string | null>(variants[0]?.id ?? null);

  const addToCart = () => {
    // mock add + broadcast to mini-cart
    const thumb = "/placeholder.png";
    const summary = { count: 1, total: price * qty, thumb, currency: "₹" };
    window.dispatchEvent(new CustomEvent("cart:summary", { detail: summary }));
    localStorage.setItem("cart:summary", JSON.stringify(summary));
    alert(`Added (mock): ${title} · qty ${qty}${selected ? ` · ${selected}` : ""}`);
  };

  return (
    <div className="rounded-2xl border p-5 shadow-sm lg:sticky lg:top-24 lg:ml-auto max-w-[420px]">
      {/* price row */}
      <div className="flex items-end gap-3">
        <div className="text-[28px] font-semibold text-emerald-600">{f(price)}</div>
        {typeof mrp === "number" && <div className="text-gray-400 line-through">{f(mrp)}</div>}
        {rxRequired && (
          <span className="ml-auto inline-flex items-center rounded-full bg-rose-50 px-2 py-0.5 text-rose-700 text-xs font-semibold border border-rose-200">
            Rx required
          </span>
        )}
      </div>

      {/* variants */}
      {variants.length > 0 && (
        <div className="mt-4">
          <div className="text-sm font-medium text-gray-700 mb-2">Pack</div>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => {
              const active = selected === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelected(v.id)}
                  className={[
                    "rounded-xl border px-3 py-2 text-sm transition",
                    active
                      ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                      : "border-gray-300 hover:bg-gray-50",
                  ].join(" ")}
                  aria-pressed={active}
                >
                  {v.title}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* qty + ctas */}
      <div className="mt-5 flex items-center gap-3">
        <div className="inline-flex items-center rounded-xl border">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="px-3 py-2"
            aria-label="Decrease quantity"
          >
            –
          </button>
          <div className="w-10 text-center">{qty}</div>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(99, q + 1))}
            className="px-3 py-2"
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>

        <button
          type="button"
          className="flex-1 rounded-xl bg-emerald-600 px-5 py-3 text-white font-semibold hover:bg-emerald-700"
          onClick={addToCart}
        >
          Add to Cart
        </button>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border hover:bg-gray-50"
          aria-label="Add to wishlist (mock)"
          onClick={() => alert("Wishlist (mock)")}
        >
          <Heart className="h-5 w-5" />
        </button>
      </div>

      {pack && <div className="mt-3 text-sm text-gray-600">Pack: {pack}</div>}

      {/* service strip */}
      <div className="mt-5 grid grid-cols-3 divide-x rounded-xl border bg-gray-50 text-center text-[12px] text-gray-600">
        <div className="py-2">Fast delivery</div>
        <div className="py-2">Easy returns</div>
        <div className="py-2">Secure payment</div>
      </div>
    </div>
  );
}
