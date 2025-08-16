// src/app/components/layout/shared/FreeShippingBar.tsx
"use client";

type Props = {
  /** Cart/PDP subtotal in MAJOR units */
  subtotalMajor: number;
  /** Threshold in MAJOR units */
  thresholdMajor: number;
  /** Money formatter (n => "₹123.00") */
  format: (n: number) => string;
  className?: string;
};

export default function FreeShippingBar({
  subtotalMajor,
  thresholdMajor,
  format,
  className = "",
}: Props) {
  const remaining = Math.max(0, thresholdMajor - subtotalMajor);
  const pct = Math.min(100, Math.round((subtotalMajor / thresholdMajor) * 100));

  return (
    <div className={className}>
      <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
        {remaining > 0 ? (
          <>
            <span>Spend {format(remaining)} more for free shipping</span>
            <span>{pct}%</span>
          </>
        ) : (
          <span className="text-emerald-700 font-medium">You’ve unlocked free shipping!</span>
        )}
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full bg-emerald-500 transition-[width] duration-300"
          style={{ width: `${pct}%` }}
          aria-hidden
        />
      </div>
    </div>
  );
}
