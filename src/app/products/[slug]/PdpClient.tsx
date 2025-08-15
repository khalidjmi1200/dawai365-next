"use client";

import { useMemo, useState } from "react";
import type { UIProduct, UIVariant } from "@/types/product";

function formatMoney(amount: number | null, currency_code: string | null) {
  if (amount == null) return "—";
  const code = (currency_code || "INR").toUpperCase();
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: code }).format(amount);
  } catch {
    // fallback if Intl fails for some reason
    return `${amount} ${code}`;
  }
}

type Props = { product: UIProduct };

export default function PdpClient({ product }: Props) {
  // initialize selection from first variant if possible, otherwise first value of each option
  const initialSelection = useMemo(() => {
    if (product.variants?.[0]?.options) return { ...product.variants[0].options };
    const obj: Record<string, string> = {};
    (product.options || []).forEach((o) => {
      obj[o.title] = o.values?.[0] ?? "";
    });
    return obj;
  }, [product]);

  const [selected, setSelected] = useState<Record<string, string>>(initialSelection);

  const selectedVariant: UIVariant | undefined = useMemo(() => {
    const all = product.variants || [];
    // find a variant whose options match the selected map
    return (
      all.find((v) =>
        Object.entries(v.options || {}).every(([k, vval]) => selected[k] === vval)
      ) || all[0]
    );
  }, [product.variants, selected]);

  const priceLabel = formatMoney(selectedVariant?.price ?? null, selectedVariant?.currency_code ?? null);

  return (
    <div className="space-y-4">
      {/* Title & Price */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{product.title}</h1>
          {product.subtitle && <p className="text-neutral-600">{product.subtitle}</p>}
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold">{priceLabel}</div>
          {selectedVariant?.mrp && (
            <div className="text-sm text-neutral-500 line-through">
              {formatMoney(selectedVariant.mrp, selectedVariant.currency_code)}
            </div>
          )}
        </div>
      </div>

      {/* Option selectors */}
      {product.options?.length ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {product.options.map((opt) => (
            <label key={opt.id} className="flex flex-col gap-1 text-sm">
              <span className="text-neutral-700">{opt.title}</span>
              <select
                className="rounded-lg border bg-white px-3 py-2"
                value={selected[opt.title] ?? ""}
                onChange={(e) => {
                  const next = { ...selected, [opt.title]: e.target.value };
                  setSelected(next);
                  console.log("Changed option:", opt.title, "=>", e.target.value, next);
                }}
              >
                {opt.values.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      ) : null}

      {/* CTA row */}
      <div className="flex items-center gap-3">
        <button
          className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:opacity-50"
          disabled={!selectedVariant}
          onClick={() => {
            console.log("Add to cart clicked", {
              product_id: product.id,
              variant_id: selectedVariant?.id,
              selected,
            });
            // TODO: wire /api/cart later
          }}
        >
          Add to cart
        </button>

        <span className="text-sm text-neutral-500">
          Variant: <code>{selectedVariant?.title ?? "—"}</code>
        </span>
      </div>

      {/* Dev log switch */}
      <details className="mt-2">
        <summary className="cursor-pointer text-sm font-medium">Debug: selection & variant</summary>
        <pre className="mt-2 overflow-auto rounded bg-neutral-50 p-3 text-xs">
{JSON.stringify({ selected, selectedVariant }, null, 2)}
        </pre>
      </details>
    </div>
  );
}
