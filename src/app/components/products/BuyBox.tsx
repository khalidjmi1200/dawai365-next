"use client";

import { useMemo } from "react";
import {
  BadgePercent, ShieldCheck, Truck, RotateCcw, Headset, CreditCard, Store, Sparkles, Plus,
} from "lucide-react";
import { formatMoney } from "@/lib/money";
import PaymentBadges from "@/components/layout/shared/PaymentBadges";
import FreeShippingBar from "@/components/layout/shared/FreeShippingBar";
import { FREE_SHIP_THRESHOLD_MAJOR } from "@/config/store";

type BuyBoxProps = {
  priceMajor: number;
  mrpMajor?: number;
  currency: string;

  qty: number;
  setQty: (n: number) => void;

  loading?: boolean;
  onAdd?: () => void;
  onBuyNow?: () => void;

  baseSubtotalMajor?: number;

  membershipPriceMajor?: number;
  etaText?: string;
  supportText?: string;
  returnText?: string;
  codText?: string;
  pickupText?: string;
  perks?: React.ReactNode;

  extraActions?: React.ReactNode;
  showPaymentBadges?: boolean;

  /** NEW: state flags */
  isPurchasable?: boolean;    // default true
  rxRequired?: boolean;       // show Upload Prescription primary CTA
  outOfStock?: boolean;       // show Notify Me primary CTA
  onUploadRx?: () => void;
  onNotifyMe?: () => void;

  /** NEW: unit price hint e.g. "₹22.00 / tablet" */
  unitPriceText?: string | null;
};

export default function BuyBox({
  priceMajor,
  mrpMajor,
  currency,
  qty,
  setQty,
  loading,
  onAdd,
  onBuyNow,
  baseSubtotalMajor = 0,
  membershipPriceMajor,
  etaText = "Instant delivery in 2–4h",
  supportText = "24/7 customer support",
  returnText = "Hassle-free 7-day returns",
  codText = "Cash on delivery available",
  pickupText,
  perks,
  extraActions,
  showPaymentBadges = false,

  isPurchasable = true,
  rxRequired = false,
  outOfStock = false,
  onUploadRx,
  onNotifyMe,
  unitPriceText,
}: BuyBoxProps) {
  const hasDiscount = mrpMajor != null && mrpMajor > priceMajor;

  const discountPct = useMemo(() => {
    if (!hasDiscount || !mrpMajor) return 0;
    return Math.round(((mrpMajor - priceMajor) / mrpMajor) * 100);
  }, [hasDiscount, mrpMajor, priceMajor]);

  const lineSubtotalMajor = priceMajor * Math.max(1, qty);
  const progressSubtotalMajor = baseSubtotalMajor + lineSubtotalMajor;

  // decide CTA mode
  const mode = outOfStock ? "oos" : rxRequired ? "rx" : isPurchasable ? "buy" : "disabled";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
      {/* Member ribbon */}
      {membershipPriceMajor != null && (
        <div className="mb-3 grid grid-cols-[1fr_auto] items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3 py-2 text-white">
          <div className="flex items-center gap-2 text-sm">
            <Sparkles className="h-4 w-4" />
            <span>Member price</span>
          </div>
          <div className="font-semibold">
            {formatMoney(membershipPriceMajor, currency)}
          </div>
        </div>
      )}

      {/* Price + Qty */}
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="text-3xl font-extrabold leading-none">
            {formatMoney(priceMajor, currency)}
          </div>
          {unitPriceText && (
            <div className="mt-0.5 text-xs text-slate-600">{unitPriceText}</div>
          )}
          {hasDiscount && mrpMajor != null && (
            <div className="mt-1 flex items-center gap-2">
              <span className="text-sm text-slate-500 line-through">
                {formatMoney(mrpMajor, currency)}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                <BadgePercent className="h-3.5 w-3.5" />
                -{discountPct}%
              </span>
            </div>
          )}
        </div>

        {/* Qty stepper */}
        <div className="inline-flex items-center rounded-lg border border-slate-200">
          <button
            className="h-9 w-9 grid place-items-center disabled:opacity-40"
            aria-label="Decrease quantity"
            onClick={() => setQty(Math.max(1, qty - 1))}
            disabled={loading || mode !== "buy"}
          >
            <Plus className="h-4 w-4 rotate-45" />
          </button>
          <input
            inputMode="numeric"
            pattern="[0-9]*"
            className="w-12 text-center text-sm font-semibold outline-none"
            value={qty}
            onChange={(e) => {
              const v = Number(e.target.value.replace(/\D+/g, "")) || 1;
              setQty(Math.max(1, v));
            }}
            aria-label="Quantity"
            disabled={loading || mode !== "buy"}
          />
          <button
            className="h-9 w-9 grid place-items-center disabled:opacity-40"
            aria-label="Increase quantity"
            onClick={() => setQty(qty + 1)}
            disabled={loading || mode !== "buy"}
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <FreeShippingBar
        className="mt-4"
        subtotalMajor={progressSubtotalMajor}
        thresholdMajor={FREE_SHIP_THRESHOLD_MAJOR}
        format={(n) => formatMoney(n, currency)}
      />

      {/* Primary CTAs based on mode */}
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {mode === "oos" && (
          <>
            <button
              className="inline-flex h-11 items-center justify-center rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800"
              onClick={onNotifyMe}
            >
              Notify me
            </button>
            <button
              className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-500"
              disabled
              title="Out of stock"
            >
              Out of stock
            </button>
          </>
        )}

        {mode === "rx" && (
          <>
            <button
              className="inline-flex h-11 items-center justify-center rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700"
              onClick={onUploadRx}
            >
              Upload prescription
            </button>
            <button
              className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-600"
              title="Add to cart disabled for RX"
              disabled
            >
              Add to cart
            </button>
          </>
        )}

        {mode === "buy" && (
          <>
            <button
              className="inline-flex h-11 items-center justify-center rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              onClick={onAdd}
              disabled={loading}
              aria-live="polite"
            >
              {loading ? "Adding…" : "Add to cart"}
            </button>
            <button
              className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold hover:bg-slate-50 disabled:opacity-60"
              onClick={onBuyNow}
              disabled={loading || !onBuyNow}
              title={onBuyNow ? "Buy now" : "Buy now unavailable"}
            >
              Buy now
            </button>
          </>
        )}

        {mode === "disabled" && (
          <>
            <button
              className="inline-flex h-11 items-center justify-center rounded-xl bg-slate-300 px-4 text-sm font-semibold text-white"
              disabled
            >
              Unavailable
            </button>
            <button
              className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-600"
              disabled
            >
              Buy now
            </button>
          </>
        )}
      </div>

      {/* Compact perk chips */}
      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        {etaText && (
          <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1">
            <Truck className="h-3.5 w-3.5" />
            {etaText}
          </span>
        )}
        {codText && (
          <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1">
            <CreditCard className="h-3.5 w-3.5" />
            COD
          </span>
        )}
        {supportText && (
          <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1">
            <Headset className="h-3.5 w-3.5" />
            24/7
          </span>
        )}
        {returnText && (
          <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1">
            <RotateCcw className="h-3.5 w-3.5" />
            7-day return
          </span>
        )}
        {pickupText && (
          <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1">
            <Store className="h-3.5 w-3.5" />
            Pickup
          </span>
        )}
        {perks}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div />
        <div className="inline-flex items-center gap-1 text-xs text-emerald-700">
          <ShieldCheck className="h-4 w-4" />
          <span>Secure checkout</span>
        </div>
      </div>

      {extraActions && <div className="mt-3">{extraActions}</div>}
      {showPaymentBadges && <div className="mt-4"><PaymentBadges /></div>}
    </div>
  );
}
