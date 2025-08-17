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
// (Keep only a dynamic import for ETA; SSR off for time-aware calc)
import PincodeCheck from "@/components/products/PincodeCheck";
import FbtMini from "@/components/products/FbtMini";
import BuyBox from "@/components/products/BuyBox";
import dynamic from "next/dynamic";

const DeliveryETA = dynamic(() => import("@/components/products/DeliveryETA"), { ssr: false });

type Props = { product: UIProduct };

export default function PdpClient({ product }: Props) {
    const { add, busy, subtotal } = useCart(); // subtotal is MAJOR units (₹)
    const { toast } = useToast();

    // Use cart subtotal directly (MAJOR) so PDP progress bar matches cart
    const cartSubtotalMajor = subtotal ?? 0;

    // Initial option selection
    const initialSelection = useMemo(() => {
        // prefer first variant's options (ensures a valid variant mapping)
        if (product?.variants?.[0]?.options) return { ...product.variants[0].options };
        // otherwise, pick the first value of each product option
        const obj: Record<string, string> = {};
        (product?.options || []).forEach((o) => (obj[o.title] = o.values?.[0] ?? ""));
        return obj;
    }, [product]);

    const [selected, setSelected] = useState<Record<string, string>>(initialSelection);
    const [qty, setQty] = useState(1);

    // Resolve selected variant
    const selectedVariant: UIVariant | undefined = useMemo(() => {
        const all = product?.variants || [];
        if (!all.length) return undefined;
        return (
            all.find((v) =>
                Object.entries(v.options || {}).every(([k, val]) => selected[k] === val)
            ) || all[0]
        );
    }, [product?.variants, selected]);

    // Pricing (major units) - note: price can be null in your type
    const priceMinor = selectedVariant?.price ?? 0;
    const currency = (selectedVariant?.currency_code || "INR").toUpperCase();
    const priceMajor = toMajor(priceMinor);
    const mrpMajor = selectedVariant?.mrp != null ? toMajor(selectedVariant.mrp) : undefined;

    // Rating + manufacturer (new shapes)
    const ratingValue = product?.rating?.value ?? null;  // number | null
    const ratingCount = product?.rating?.count ?? null;  // number | null
    const manufacturerName = product?.manufacturer?.name ?? null;
    const manufacturerLicense = product?.manufacturer?.license ?? null;

    // Purchasability:
    // disable CTAs if price is null OR OOS with inventory management and no backorder
    const isPurchasable =
        selectedVariant?.price != null &&
        !(selectedVariant?.manage_inventory &&
            selectedVariant?.in_stock === false &&
            !selectedVariant?.allow_backorder);

    async function onAdd() {
        if (!selectedVariant || !isPurchasable) return;
        try {
            await add(selectedVariant.id, Math.max(1, qty));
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

                    {/* Show rating only if present */}
                    {typeof ratingValue === "number" && (
                        <div className="inline-flex items-center gap-1 text-sm text-amber-700">
                            <Stars value={ratingValue} size={14} />
                            {typeof ratingCount === "number" && (
                                <a href="#reviews" className="underline decoration-dotted">
                                    {ratingCount} reviews
                                </a>
                            )}
                        </div>
                    )}
                </div>

                {product.subtitle && (
                    <p className="mt-0.5 text-slate-600 line-clamp-2">{product.subtitle}</p>
                )}

                {(selectedVariant?.sku || manufacturerName || manufacturerLicense) && (
                    <p className="mt-0.5 text-xs text-slate-500">
                        {selectedVariant?.sku ? <>SKU: {selectedVariant.sku}</> : null}
                        {selectedVariant?.sku && (manufacturerName || manufacturerLicense) ? " · " : ""}
                        {manufacturerName ? <>Manufacturer: {manufacturerName}</> : null}
                        {manufacturerName && manufacturerLicense ? " · " : ""}
                        {manufacturerLicense ? <>License: {manufacturerLicense}</> : null}
                    </p>
                )}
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
                        <div key={opt.id ?? opt.title} className="flex items-center gap-3">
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

            {/* Buy Box — progress bar uses CART subtotal (MAJOR) + current line */}
            <BuyBox
                priceMajor={priceMajor}
                mrpMajor={mrpMajor}
                currency={currency}
                qty={qty}
                setQty={setQty}
                loading={busy || !isPurchasable}
                onAdd={onAdd}
                onBuyNow={isPurchasable ? () => { } : undefined}
                baseSubtotalMajor={cartSubtotalMajor} // keeps PDP bar = cart logic
                membershipPriceMajor={priceMajor * 0.9}
                etaText="Instant delivery in 2–4h"
                codText="Cash on delivery available"
                returnText="Hassle-free 7-day returns"
                supportText="24/7 customer support"
                pickupText="Pickup available at nearby stores"
            />

            {/* Highlights (if provided) */}
            {!!product.highlights?.length && (
                <div className="rounded-xl border border-slate-200 p-3 sm:p-4">
                    <h3 className="text-sm font-semibold mb-2">Highlights</h3>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                        {product.highlights.slice(0, 6).map((h, i) => (
                            <li key={i}>{h}</li>
                        ))}
                    </ul>
                </div>
            )}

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
