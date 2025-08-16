// src/app/components/products/BuyBox.tsx
"use client";

import { useMemo } from "react";
import {
  BadgePercent,
  ShieldCheck,
  Truck,
  RotateCcw,
  Headset,
  Heart,
  Share2,
  CreditCard,
  Store,
  Sparkles,
  Info,
  Plus,
  Minus,
} from "lucide-react";
import { formatMoney } from "@/lib/money";
import PaymentBadges from "@/components/layout/shared/PaymentBadges";

type BuyBoxProps = {
  /** Major units (e.g. 220 for ₹220) */
  priceMajor: number;
  /** Major units MRP (optional) */
  mrpMajor?: number;
  currency: string;

  /** controlled by parent */
  qty: number;
  setQty: (n: number) => void;

  loading?: boolean;
  onAdd: () => void;
  onBuyNow?: () => void;
  onWishlist?: () => void;
  onShare?: () => void;

  /** Optional UI bits */
  membershipPriceMajor?: number;         // show a member ribbon
  freeShippingThresholdMajor?: number;   // show progress bar if provided
  etaText?: string;                      // e.g. "Instant delivery in 2–4h"
  supportText?: string;                  // e.g. "24/7 customer support"
  returnText?: string;                   // e.g. "Hassle-free 7-day returns"
  codText?: string;                      // e.g. "Cash on delivery available"
  emiText?: string;                      // e.g. "Pay in 4 interest-free payments"
  pickupText?: string;                   // e.g. "Pickup at nearby stores"
  perks?: React.ReactNode;               // extra bullet list from parent

  /** New: custom actions area (e.g., phone + WhatsApp) */
  extraActions?: React.ReactNode;

  /** New: show/hide payment badges (default false) */
  showPaymentBadges?: boolean;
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
  onWishlist,
  onShare,
  membershipPriceMajor,
  freeShippingThresholdMajor,
  etaText = "Instant delivery in 2–4h",
  supportText = "24/7 customer support",
  returnText = "Hassle-free 7-day returns",
  codText = "Cash on delivery available",
  emiText,
  pickupText,
  perks,
  extraActions,
  showPaymentBadges = false,
}: BuyBoxProps) {
  const hasDiscount = mrpMajor != null && mrpMajor > priceMajor;

  const discountPct = useMemo(() => {
    if (!hasDiscount || !mrpMajor) return 0;
    return Math.round(((mrpMajor - priceMajor) / mrpMajor) * 100);
  }, [hasDiscount, mrpMajor, priceMajor]);

  const subtotal = priceMajor * Math.max(1, qty);

  const freeShipProgress = useMemo(() => {
    if (!freeShippingThresholdMajor) return null;
    const pct = Math.max(
      0,
      Math.min(100, Math.round((subtotal / freeShippingThresholdMajor) * 100))
    );
    const remaining = Math.max(0, freeShippingThresholdMajor - subtotal);
    return { pct, remaining };
  }, [subtotal, freeShippingThresholdMajor]);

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
            disabled={loading}
          >
            <Minus className="h-4 w-4" />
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
            disabled={loading}
          />
          <button
            className="h-9 w-9 grid place-items-center disabled:opacity-40"
            aria-label="Increase quantity"
            onClick={() => setQty(qty + 1)}
            disabled={loading}
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Free shipping progress */}
      {freeShipProgress && (
        <div className="mt-4">
          <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
            <span>
              Spend {formatMoney(freeShipProgress.remaining, currency)} more for free shipping
            </span>
            <span>{freeShipProgress.pct}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full bg-emerald-500 transition-[width] duration-300"
              style={{ width: `${freeShipProgress.pct}%` }}
              aria-hidden
            />
          </div>
        </div>
      )}

      {/* Primary CTAs */}
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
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
      </div>

      {/* Benefits / Perks */}
      <div className="mt-4 grid gap-2 rounded-xl bg-slate-50 p-3 text-sm text-slate-800">
        {etaText && <Row icon={<Truck className="h-4 w-4" />} text={etaText} />}
        {codText && <Row icon={<CreditCard className="h-4 w-4" />} text={codText} />}
        {supportText && <Row icon={<Headset className="h-4 w-4" />} text={supportText} />}
        {returnText && <Row icon={<RotateCcw className="h-4 w-4" />} text={returnText} />}
        {emiText && <Row icon={<Info className="h-4 w-4" />} text={emiText} />}
        {pickupText && <Row icon={<Store className="h-4 w-4" />} text={pickupText} />}
        {perks}
      </div>

      {/* Secondary row: wishlist/share + trust */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            className="inline-flex items-center gap-1 rounded-full border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50"
            onClick={onWishlist}
            title="Add to wishlist"
          >
            <Heart className="h-4 w-4" />
            Wishlist
          </button>
          <button
            className="inline-flex items-center gap-1 rounded-full border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50"
            onClick={onShare}
            title="Share"
          >
            <Share2 className="h-4 w-4" />
            Share
          </button>
        </div>

        <div className="inline-flex items-center gap-1 text-xs text-emerald-700">
          <ShieldCheck className="h-4 w-4" />
          <span>Secure checkout</span>
        </div>
      </div>

      {/* Custom actions (e.g., phone chip + WhatsApp) */}
      {extraActions && <div className="mt-3">{extraActions}</div>}

      {/* Payment badges (optional) */}
      {showPaymentBadges ? (
        <div className="mt-4">
          <PaymentBadges />
        </div>
      ) : null}
    </div>
  );
}

function Row({ icon, text }: { icon: React.ReactNode; text: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 text-slate-600">{icon}</span>
      <span>{text}</span>
    </div>
  );
}
