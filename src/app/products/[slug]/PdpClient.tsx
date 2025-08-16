"use client";

import { useMemo, useState } from "react";
import type { UIProduct, UIVariant } from "@/types/product";
import { Minus, Plus } from "lucide-react";
import { useCart } from "@/contexts/cart-context";
import { toMajor, formatMoney } from "@/lib/money";
import { useToast } from "@/components/ui/use-toast";

type Props = { product: UIProduct };

export default function PdpClient({ product }: Props) {
  const { add, busy } = useCart();
  const { toast } = useToast();

  // Build initial selection from first variant (or first option values)
  const initialSelection = useMemo(() => {
    if (product.variants?.[0]?.options) return { ...product.variants[0].options };
    const obj: Record<string, string> = {};
    (product.options || []).forEach((o) => (obj[o.title] = o.values?.[0] ?? ""));
    return obj;
  }, [product]);

  const [selected, setSelected] = useState<Record<string, string>>(initialSelection);
  const [qty, setQty] = useState(1);

  // Pick variant whose options match selection; fallback to first
  const selectedVariant: UIVariant | undefined = useMemo(() => {
    const all = product.variants || [];
    if (!all.length) return undefined;
    return (
      all.find((v) =>
        Object.entries(v.options || {}).every(([k, val]) => selected[k] === val)
      ) || all[0]
    );
  }, [product.variants, selected]);

  const currency = (selectedVariant?.currency_code ?? "INR").toUpperCase();
  const priceMajor = toMajor(selectedVariant?.price ?? 0);
  const mrpMajor = selectedVariant?.mrp != null ? toMajor(selectedVariant.mrp) : null;
  const hasDiscount = mrpMajor != null && mrpMajor > priceMajor;
  const discountPct =
    hasDiscount ? Math.round(((mrpMajor! - priceMajor) / mrpMajor!) * 100) : 0;

  const priceLabel = formatMoney(priceMajor, currency);

  async function onAdd() {
    if (!selectedVariant) return;
    try {
      await add(selectedVariant.id, qty); // provider opens the drawer
    } catch (e) {
      console.error("add to cart failed", e);
      toast({
        title: "Couldn’t add to cart",
        description: "Please try again in a moment.",
        variant: "destructive",
      });
    }
  }

  return (
    <div className="space-y-4">
      {/* Title & Price */}
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold truncate">{product.title}</h1>
          {product.subtitle && (
            <p className="text-neutral-600">{product.subtitle}</p>
          )}
        </div>

        <div className="text-right">
          <div className="text-2xl font-bold">{priceLabel}</div>
          {hasDiscount && (
            <div className="text-sm">
              <span className="text-neutral-500 line-through mr-1">
                {formatMoney(mrpMajor!, currency)}
              </span>
              <span className="text-emerald-600 font-semibold">-{discountPct}%</span>
            </div>
          )}
        </div>
      </div>

      {/* Option selectors */}
      {!!product.options?.length && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {product.options.map((opt) => (
            <label key={opt.id} className="flex flex-col gap-1 text-sm">
              <span className="text-neutral-700">{opt.title}</span>
              <select
                className="rounded-lg border bg-white px-3 py-2"
                value={selected[opt.title] ?? ""}
                onChange={(e) =>
                  setSelected((s) => ({ ...s, [opt.title]: e.target.value }))
                }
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
      )}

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

          {/* allow typing as well */}
          <input
            inputMode="numeric"
            pattern="[0-9]*"
            className="w-12 text-center text-sm font-semibold outline-none"
            value={qty}
            onChange={(e) => {
              const val = e.target.value.replace(/\D+/g, "");
              setQty(Math.max(1, Number(val || "1")));
            }}
            aria-label="Quantity"
            disabled={busy}
          />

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
          aria-live="polite"
        >
          {busy ? "Adding…" : "Add to cart"}
        </button>

        <span className="text-sm text-neutral-500">
          Variant: <code>{selectedVariant?.title ?? "—"}</code>
        </span>
      </div>
    </div>
  );
}
