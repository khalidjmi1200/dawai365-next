// src/app/products/[slug]/PdpClient.tsx
"use client";

import { useMemo, useState } from "react";
import type { UIProduct, UIVariant } from "@/types/product";
import { useCart } from "@/contexts/cart-context";
import { toMajor } from "@/lib/money";
import { useToast } from "@/components/ui/use-toast";
import BuyBox from "@/components/products/BuyBox";

type Props = { product: UIProduct };

export default function PdpClient({ product }: Props) {
    const { add, busy } = useCart();
    const { toast } = useToast();

    // Initial selection from first variant (or first value of each option)
    const initialSelection = useMemo(() => {
        if (product.variants?.[0]?.options) return { ...product.variants[0].options };
        const obj: Record<string, string> = {};
        (product.options || []).forEach((o) => (obj[o.title] = o.values?.[0] ?? ""));
        return obj;
    }, [product]);

    const [selected, setSelected] = useState<Record<string, string>>(initialSelection);
    const [qty, setQty] = useState(1);

    // Match selected options to a variant; fallback to first
    const selectedVariant: UIVariant | undefined = useMemo(() => {
        const all = product.variants || [];
        if (!all.length) return undefined;
        return (
            all.find((v) =>
                Object.entries(v.options || {}).every(([k, val]) => selected[k] === val)
            ) || all[0]
        );
    }, [product.variants, selected]);

    // Pricing (ensure MAJOR units)
    const currency = (selectedVariant?.currency_code ?? "INR").toUpperCase();
    const priceMajor = toMajor(selectedVariant?.price ?? 0);
    const mrpMajor = selectedVariant?.mrp != null ? toMajor(selectedVariant.mrp) : undefined;

    async function onAdd() {
        if (!selectedVariant) return;
        try {
            await add(selectedVariant.id, qty); // cart drawer opens from context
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
            {/* Title & subtitle */}
            <div className="min-w-0">
                <h1 className="text-2xl font-semibold truncate">{product.title}</h1>
                {product.subtitle && <p className="text-neutral-600">{product.subtitle}</p>}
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

            {/* Buy Box (price + qty + Add) */}
            <BuyBox
                priceMajor={priceMajor}
                mrpMajor={mrpMajor}
                currency={currency}
                qty={qty}
                setQty={setQty}
                loading={busy}
                onAdd={onAdd}
                onBuyNow={() => {/* optional: create cart + go to checkout */ }}
                onWishlist={() => {/* optional */ }}
                onShare={() => navigator.share?.({ title: product.title, url: location.href })}
                membershipPriceMajor={priceMajor * 0.9}          // optional
                freeShippingThresholdMajor={499}                 // optional
                etaText="Instant delivery in 2–4h"
                codText="Cash on delivery available"
                returnText="Hassle-free 7-day returns"
                supportText="24/7 customer support"
                emiText="Pay in 4 interest-free payments"
                pickupText="Pickup available at nearby stores"
            />

            {/* Small variant note */}
            <div className="text-sm text-neutral-500">
                Variant: <code>{selectedVariant?.title ?? "—"}</code>
            </div>
        </div>
    );
}
