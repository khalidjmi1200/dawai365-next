"use client";

import { useMemo, useState } from "react";
import type { UIProduct, UIVariant } from "@/types/product";
import { Minus, Plus } from "lucide-react";
import { useCart } from "@/contexts/cart-context"; // ← NEW

function formatMoney(amount: number | null, currency_code: string | null) {
  if (amount == null) return "—";
  const code = (currency_code || "INR").toUpperCase();
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: code }).format(amount);
  } catch {
    return `${amount} ${code}`;
  }
}

type Props = { product: UIProduct };

export default function PdpClient({ product }: Props) {
  const { add, busy } = useCart();          // ← NEW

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
  const [qty, setQty] = useState(1);        // ← NEW

  const selectedVariant: UIVariant | undefined = useMemo(() => {
    const all = product.variants || [];
    return (
      all.find((v) =>
        Object.entries(v.options || {}).every(([k, vval]) => selected[k] === vval)
      ) || all[0]
    );
  }, [product.variants, selected]);

  const priceLabel = formatMoney(selectedVariant?.price ?? null, selectedVariant?.currency_code ?? null);

  async function onAdd() {                   // ← NEW
    if (!selectedVariant) return;
    try {
      await add(selectedVariant.id, qty);
      // the hook will open CartSheet via cart:open
    } catch (e) {
      console.error("add to cart failed", e);
      // optional: show a toast if you use your toast hook
    }
  }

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

      {/* Qty + CTA row */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center rounded-lg border border-slate-200">
          <button
            className="h-9 w-9 grid place-items-center"
            aria-label="Decrease quantity"
            onClick={() => setQty((n) => Math.max(1, n - 1))}
            disabled={busy}
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-10 text-center text-sm font-semibold">{qty}</span>
          <button
            className="h-9 w-9 grid place-items-center"
            aria-label="Increase quantity"
            onClick={() => setQty((n) => n + 1)}
            disabled={busy}
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <button
          className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:opacity-50"
          disabled={!selectedVariant || busy}
          onClick={onAdd}
        >
          {busy ? "Adding…" : "Add to cart"}
        </button>

        <span className="text-sm text-neutral-500">
          Variant: <code>{selectedVariant?.title ?? "—"}</code>
        </span>
      </div>

      {/* Debug */}
      <details className="mt-2">
        <summary className="cursor-pointer text-sm font-medium">Debug: selection & variant</summary>
        <pre className="mt-2 overflow-auto rounded bg-neutral-50 p-3 text-xs">
{JSON.stringify({ selected, selectedVariant }, null, 2)}
        </pre>
      </details>
    </div>
  );
}
