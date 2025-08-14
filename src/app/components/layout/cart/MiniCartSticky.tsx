"use client";

import { useEffect, useState } from "react";

type Summary = { count: number; total: number; thumb?: string; currency?: string };

export default function MiniCartSticky() {
  const [s, setS] = useState<Summary>({ count: 0, total: 0, thumb: "", currency: "₹" });

  useEffect(() => {
    const onUpdate = (e: Event) => {
      const detail = (e as CustomEvent).detail as Partial<Summary>;
      setS((prev) => ({ ...prev, ...detail }));
    };
    window.addEventListener("cart:summary", onUpdate as EventListener);
    return () => window.removeEventListener("cart:summary", onUpdate as EventListener);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("cart:summary");
      if (raw) setS((prev) => ({ ...prev, ...(JSON.parse(raw) as Summary) }));
    } catch {}
  }, []);

  if (!s.count) return null;

  const openCart = () => {
    window.dispatchEvent(new CustomEvent("cart:open"));
    setTimeout(() => {
      if (!document.body.classList.contains("cart-open")) {
        window.location.href = "/cart";
      }
    }, 50);
  };

  return (
    <div className="fixed bottom-4 right-4 z-[60]">
      <div className="flex items-center gap-3 rounded-2xl border bg-white p-2.5 shadow-2xl">
        <div className="h-11 w-11 overflow-hidden rounded-lg bg-gray-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {s.thumb ? <img src={s.thumb} alt="cart item" className="h-full w-full object-cover" /> : null}
        </div>

        <div className="min-w-[150px]">
          <div className="text-[13px] text-gray-600">
            {s.count} item{s.count > 1 ? "s" : ""}
          </div>
          <div className="text-[15px] font-semibold text-gray-900">
            {s.currency || "₹"} {(s.total / 100).toFixed(2)}
          </div>
          <div className="text-[11px] text-emerald-700">You saved ₹24.80!</div>
        </div>

        <button
          onClick={openCart}
          className="rounded-xl bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Go to Cart
        </button>
      </div>
    </div>
  );
}
