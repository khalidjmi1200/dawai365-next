// src/app/components/products/OptionPills.tsx
"use client";
import { memo } from "react";
import clsx from "clsx";

type OptionValueLike = string | { value?: string | null } | null | undefined;
type Opt = { id: string; title: string; values: OptionValueLike[] };
type VariantPick = { options?: Record<string, string>; in_stock?: boolean | null };

function toStringValues(values?: OptionValueLike[]): string[] {
  if (!Array.isArray(values)) return [];
  return values
    .map((v) => (typeof v === "string" ? v : v?.value ?? ""))
    .filter((v): v is string => !!v);
}

function isSelectable(
  optionTitle: string,
  value: string,
  selected: Record<string, string>,
  variants: VariantPick[]
) {
  const next = { ...selected, [optionTitle]: value };
  return (variants || []).some((v) => {
    const opts = v.options || {};
    return Object.entries(next).every(([k, val]) => (val ? opts[k] === val : true));
  });
}

export default memo(function OptionPills({
  option,
  selected = {},
  setSelected,
  variants = [],
  size = "sm",
  showLabel = true,
  className,
}: {
  option?: Opt;                            // tolerate missing
  selected?: Record<string, string>;
  setSelected: (next: Record<string, string>) => void;
  variants?: VariantPick[];
  size?: "sm" | "md";
  showLabel?: boolean;
  className?: string;
}) {
  if (!option) return null;

  const values = toStringValues(option.values);
  if (values.length === 0) return null;

  const current = selected[option.title] ?? "";

  return (
    <fieldset className={clsx(className)}>
      {showLabel && (
        <legend className="mb-1 text-sm font-medium text-slate-800">{option.title}</legend>
      )}

      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={option.title}>
        {values.map((val) => {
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
