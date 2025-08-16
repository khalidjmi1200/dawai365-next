// src/app/components/products/OptionPills.tsx
"use client";
import { memo } from "react";
import clsx from "clsx";

type Opt = { id: string; title: string; values: string[] };

function isSelectable(
  optionTitle: string,
  value: string,
  selected: Record<string, string>,
  variants: { options?: Record<string, string>; in_stock?: boolean | null }[]
) {
  const next = { ...selected, [optionTitle]: value };
  return variants.some((v) => {
    const opts = v.options || {};
    return Object.entries(next).every(([k, val]) => (val ? opts[k] === val : true));
  });
}

export default memo(function OptionPills({
  option,
  selected,
  setSelected,
  variants,
  size = "sm",
  showLabel = true,          // NEW: allow hiding the built-in label
  className,                 // NEW: allow wrapper styling (e.g., overflow-x)
}: {
  option: Opt;
  selected: Record<string, string>;
  setSelected: (next: Record<string, string>) => void;
  variants: { options?: Record<string, string>; in_stock?: boolean | null }[];
  size?: "sm" | "md";
  showLabel?: boolean;
  className?: string;
}) {
  const current = selected[option.title] ?? "";

  return (
    <fieldset className={clsx(className)}>
      {showLabel && (
        <legend className="mb-1 text-sm font-medium text-slate-800">
          {option.title}
        </legend>
      )}

      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={option.title}>
        {option.values.map((val) => {
          const active = current === val;
          const canPick = isSelectable(option.title, val, selected, variants);

          const base =
            "inline-flex items-center justify-center rounded-full border px-3 font-medium transition-colors";
          const pad = size === "sm" ? "h-8 text-xs" : "h-9 text-sm";
          const cls = active
            ? `${base} ${pad} border-emerald-600 bg-emerald-50 text-emerald-700`
            : canPick
            ? `${base} ${pad} border-slate-300 bg-white text-slate-700 hover:bg-slate-50`
            : `${base} ${pad} border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed`;

          return (
            <button
              key={val}
              type="button"
              role="radio"
              aria-checked={active}
              aria-pressed={active}
              disabled={!canPick}
              onClick={() => canPick && setSelected({ ...selected, [option.title]: val })}
              className={cls}
              title={!canPick ? "Not available in this combination" : val}
            >
              {val}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
});
