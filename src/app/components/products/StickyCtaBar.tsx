"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { formatMoney } from "@/lib/money";

type Props = {
  title: string;
  image?: string | null;
  priceMajor: number;
  currency: string;
  qty: number;
  setQty: (n: number) => void;
  onAdd: () => void;
  onBuyNow?: () => void;
  /** px from top before bar appears */
  showAfter?: number;
};

export default function StickyCtaBar({
  title,
  image,
  priceMajor,
  currency,
  qty,
  setQty,
  onAdd,
  onBuyNow,
  showAfter = 300,
}: Props) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > showAfter);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [showAfter]);

  return (
    <div
      className={[
        "fixed inset-x-0 bottom-0 z-40 transition-transform duration-200",
        visible ? "translate-y-0" : "translate-y-full",
      ].join(" ")}
    >
      <div className="mx-auto max-w-6xl px-3 sm:px-6 pb-3">
        <div className="rounded-2xl border shadow-lg bg-white/90 backdrop-blur px-3 py-2 sm:px-4 sm:py-3">
          <div className="flex items-center gap-3">
            {image && (
              <img
                src={image}
                alt=""
                className="h-10 w-10 rounded-lg object-cover border"
                loading="lazy"
              />
            )}
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">{title}</div>
              <div className="text-[13px] text-slate-700">
                {formatMoney(priceMajor, currency)}
              </div>
            </div>

            {/* qty stepper (compact) */}
            <div className="inline-flex items-center rounded-lg border border-slate-200">
              <button
                className="h-9 w-9 grid place-items-center"
                aria-label="Decrease quantity"
                onClick={() => setQty(Math.max(1, qty - 1))}
              >
                <Plus className="h-4 w-4 rotate-45" />
              </button>
              <input
                inputMode="numeric"
                pattern="[0-9]*"
                className="w-10 text-center text-sm font-semibold outline-none"
                value={qty}
                onChange={(e) => {
                  const v = Number(e.target.value.replace(/\D+/g, "")) || 1;
                  setQty(Math.max(1, v));
                }}
                aria-label="Quantity"
              />
              <button
                className="h-9 w-9 grid place-items-center"
                aria-label="Increase quantity"
                onClick={() => setQty(qty + 1)}
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              onClick={onAdd}
              className="h-10 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Add to cart
            </button>

            <button
              onClick={onBuyNow}
              disabled={!onBuyNow}
              className="h-10 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold hover:bg-slate-50 disabled:opacity-60"
              title={onBuyNow ? "Buy now" : "Buy now unavailable"}
            >
              Buy now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
