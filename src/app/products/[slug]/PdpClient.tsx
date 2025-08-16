// src/app/products/[slug]/PdpClient.tsx
"use client";

import { useMemo, useState } from "react";
import type { UIProduct, UIVariant } from "@/types/product";
import { useCart } from "@/contexts/cart-context";
import { toMajor } from "@/lib/money";
import { useToast } from "@/components/ui/use-toast";

import Stars from "@/components/ui/Stars";
import OptionPills from "@/components/products/OptionPills";
import BuyBox from "@/components/products/BuyBox";
import OfferChips, { defaultOffers } from "@/components/products/OfferChips";
import DeliveryETA from "@/components/products/DeliveryETA";
import PincodeCheck from "@/components/products/PincodeCheck";

type Props = { product: UIProduct };

export default function PdpClient({ product }: Props) {
    const { add, busy } = useCart();
    const { toast } = useToast();

    const initialSelection = useMemo(() => {
        if (product.variants?.[0]?.options) return { ...product.variants[0].options };
        const obj: Record<string, string> = {};
        (product.options || []).forEach((o) => (obj[o.title] = o.values?.[0] ?? ""));
        return obj;
    }, [product]);

    const [selected, setSelected] = useState<Record<string, string>>(initialSelection);
    const [qty, setQty] = useState(1);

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
    const mrpMajor = selectedVariant?.mrp != null ? toMajor(selectedVariant.mrp) : undefined;

    async function onAdd() {
        if (!selectedVariant) return;
        try {
            await add(selectedVariant.id, qty);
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
        // flex column so middle scrolls; BuyBox stays pinned
        <div className="h-full min-h-0 flex flex-col">
            {/* ── Scrollable content ───────────────────────── */}
            <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-3">
                {/* Title + rating */}
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <h1 className="text-xl sm:text-2xl font-semibold leading-tight">
                            {product.title}
                        </h1>
                        <div className="inline-flex items-center gap-1 text-sm text-amber-700">
                            <Stars value={4.8} size={14} />
                            <button className="underline decoration-dotted">35 reviews</button>
                        </div>
                    </div>
                    {product.subtitle && (
                        <p className="mt-0.5 text-slate-600 line-clamp-2">{product.subtitle}</p>
                    )}
                    <p className="mt-0.5 text-xs text-slate-500">
                        SKU: {selectedVariant?.sku || "—"}
                        {product.manufacturer ? ` · Manufacturer: ${product.manufacturer}` : ""}
                    </p>
                </div>

                {/* Utility row */}
                <div className="flex flex-wrap items-center gap-3">
                    <OfferChips offers={defaultOffers} />
                    <DeliveryETA cutoffHourLocal={17} />
                    <div className="hidden sm:block h-5 w-px bg-slate-200" />
                    <PincodeCheck />
                </div>


            </div>

            {/* ── Pinned footer ───────────────────────────── */}
            <div className="shrink-0 pt-3">
                <BuyBox
                    priceMajor={priceMajor}
                    mrpMajor={mrpMajor}
                    currency={currency}
                    qty={qty}
                    setQty={setQty}
                    loading={busy}
                    onAdd={onAdd}
                    onBuyNow={() => { }}
                    onWishlist={() => { }}
                    onShare={() => navigator.share?.({ title: product.title, url: location.href })}
                    membershipPriceMajor={priceMajor * 0.9}
                    freeShippingThresholdMajor={499}
                    etaText="Instant delivery in 2–4h"
                    codText="Cash on delivery available"
                    returnText="Hassle-free 7-day returns"
                    supportText="24/7 customer support"
                    emiText="Pay in 4 interest-free payments"
                    pickupText="Pickup available at nearby stores"
                />
            </div>
            {/* Options (one label only) */}
            {!!product.options?.length && (
                <div className="space-y-3">
                    {product.options.map((opt) => (
                        <div key={opt.id}>
                            {/* Our custom single label */}
                            <div className="mb-1 text-sm font-medium text-slate-800">{opt.title}</div>
                            {/* Make the pills row horizontally scrollable on small screens */}
                            <OptionPills
                                option={opt}
                                selected={selected}
                                setSelected={setSelected}
                                variants={product.variants || []}
                                size="sm"
                                showLabel={false}              // ← hide OptionPills' own legend
                                className="overflow-x-auto no-scrollbar" // optional helper
                            />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
