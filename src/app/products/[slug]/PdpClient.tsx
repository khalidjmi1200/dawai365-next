// src/app/products/[slug]/PdpClient.tsx
"use client";

import { useMemo, useState } from "react";
import type { UIProduct, UIVariant } from "@/types/product";
import { useCart } from "@/contexts/cart-context";
import { toMajor } from "@/lib/money";
import { useToast } from "@/components/ui/use-toast";

import Stars from "@/components/ui/Stars";
import OptionPills from "@/components/products/OptionPills";
import OfferChips, { defaultOffers } from "@/components/products/OfferChips";
import DeliveryETA from "@/components/products/DeliveryETA";
import PincodeCheck from "@/components/products/PincodeCheck";
import FbtMini from "@/components/products/FbtMini";
import BuyBox from "@/components/products/BuyBox";
import dynamic from "next/dynamic";


type Props = { product: UIProduct };

export default function PdpClient({ product }: Props) {
    const { add, busy, subtotal } = useCart(); // subtotal is MAJOR units (₹)
    const { toast } = useToast();

    // Use cart subtotal directly (MAJOR) so PDP progress bar matches cart
    const cartSubtotalMajor = subtotal ?? 0;
    const DeliveryETA = dynamic(() => import("@/components/products/DeliveryETA"), { ssr: false });


    // Initial option selection
    const initialSelection = useMemo(() => {
        if (product.variants?.[0]?.options) return { ...product.variants[0].options };
        const obj: Record<string, string> = {};
        (product.options || []).forEach((o) => (obj[o.title] = o.values?.[0] ?? ""));
        return obj;
    }, [product]);

    const [selected, setSelected] = useState<Record<string, string>>(initialSelection);
    const [qty, setQty] = useState(1);

    // Resolve selected variant
    const selectedVariant: UIVariant | undefined = useMemo(() => {
        const all = product.variants || [];
        if (!all.length) return undefined;
        return (
            all.find((v) =>
                Object.entries(v.options || {}).every(([k, val]) => selected[k] === val)
            ) || all[0]
        );
    }, [product.variants, selected]);

    // Pricing (major units)
    const currency = (selectedVariant?.currency_code ?? "INR").toUpperCase();
    const priceMajor = toMajor(selectedVariant?.price ?? 0);
    const mrpMajor = selectedVariant?.mrp != null ? toMajor(selectedVariant.mrp) : undefined;

    async function onAdd() {
        if (!selectedVariant) return;
        try {
            await add(selectedVariant.id, qty);
        } catch {
            toast({ title: "Couldn’t add to cart", variant: "destructive" });
        }
    }

    async function onAddBundle(ids: string[]) {
        try {
            for (const id of ids) await add(id, 1);
            toast({ title: "Bundle added to cart" });
        } catch {
            toast({ title: "Couldn’t add bundle", variant: "destructive" });
        }
    }

    return (
        <div className="space-y-3">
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

            {/* Offers · ETA · Pincode */}
            <div className="flex flex-wrap items-center gap-3">
                <OfferChips offers={defaultOffers} />
                <DeliveryETA cutoffHourLocal={17} />
                <div className="hidden sm:block h-5 w-px bg-slate-200" />
                <PincodeCheck />
            </div>

            {/* Pack Size */}
            {!!product.options?.length && (
                <div className="space-y-2">
                    {product.options.map((opt) => (
                        <div key={opt.id} className="flex items-center gap-3">
                            <div className="text-sm font-medium text-slate-800 shrink-0 min-w-[84px]">
                                {opt.title}
                            </div>
                            <OptionPills
                                option={opt}
                                selected={selected}
                                setSelected={setSelected}
                                variants={product.variants || []}
                                size="sm"
                                showLabel={false}
                                className="overflow-x-auto no-scrollbar"
                            />
                        </div>
                    ))}
                </div>
            )}



            {/* Buy Box — progress bar uses CART subtotal (MAJOR) + current selection */}
            <BuyBox
                priceMajor={priceMajor}
                mrpMajor={mrpMajor}
                currency={currency}
                qty={qty}
                setQty={setQty}
                loading={busy}
                onAdd={onAdd}
                onBuyNow={() => { }}
                baseSubtotalMajor={cartSubtotalMajor}  // ← ensures PDP bar matches cart logic
                membershipPriceMajor={priceMajor * 0.9}
                etaText="Instant delivery in 2–4h"
                codText="Cash on delivery available"
                returnText="Hassle-free 7-day returns"
                supportText="24/7 customer support"
                pickupText="Pickup available at nearby stores"
            />
            {/* FBT */}
            <FbtMini
                base={{
                    id: selectedVariant?.id || product.variants?.[0]?.id || product.id,
                    title: product.title,
                    priceMajor,
                    currency,
                    image: product.images?.[0]?.url || product.thumbnail || "/placeholder.svg",
                }}
                extras={[
                    { id: "thermo-001", title: "Digital Thermometer", priceMajor: 249, currency, image: "/placeholder.svg", checked: true },
                    { id: "vitc-500", title: "Vitamin C 500mg", priceMajor: 199, currency, image: "/placeholder.svg" },
                ]}
                onAddBundle={onAddBundle}
            />
        </div>
    );
}
