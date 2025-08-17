// src/app/products/[slug]/PdpClient.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import type { UIProduct, UIVariant } from "@/types/product";
import { useCart } from "@/contexts/cart-context";
import { toMajor } from "@/lib/money";
import { useToast } from "@/components/ui/use-toast";
import { track } from "@/lib/analytics";

import Stars from "@/components/ui/Stars";
import OptionPills from "@/components/products/OptionPills";
import OfferChips, { defaultOffers } from "@/components/products/OfferChips";
import PincodeCheck from "@/components/products/PincodeCheck";
import FbtMini from "@/components/products/FbtMini";
import BuyBox from "@/components/products/BuyBox";
import StickyCtaBar from "@/components/products/StickyCtaBar";
import NotifyMeDialog from "@/components/products/NotifyMeDialog";
import dynamic from "next/dynamic";

// Time/viewport dependent → no SSR
const DeliveryETA = dynamic(() => import("@/components/products/DeliveryETA"), { ssr: false });

type Props = { product: UIProduct };

export default function PdpClient({ product }: Props) {
  const { add, busy, subtotal } = useCart(); // subtotal is MAJOR units (₹)
  const { toast } = useToast();

  // Use cart subtotal directly (MAJOR) so PDP progress bar matches cart
  const cartSubtotalMajor = subtotal ?? 0;

  // Initial option selection
  const initialSelection = useMemo(() => {
    if (product?.variants?.[0]?.options) return { ...product.variants[0].options };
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

  // Pricing (major units)
  const priceMinor = selectedVariant?.price ?? 0;
  const currency = (selectedVariant?.currency_code || "INR").toUpperCase();
  const priceMajor = toMajor(priceMinor);
  const mrpMajor = selectedVariant?.mrp != null ? toMajor(selectedVariant.mrp) : undefined;

  // Rating + manufacturer
  const ratingValue = product?.rating?.value ?? null;
  const ratingCount = product?.rating?.count ?? null;
  const manufacturerName = product?.manufacturer?.name ?? null;
  const manufacturerLicense = product?.manufacturer?.license ?? null;

  // State flags
  const rxRequired = product?.rx_required === true;

  const outOfStock =
    !!(selectedVariant?.manage_inventory &&
      selectedVariant?.in_stock === false &&
      !selectedVariant?.allow_backorder);

  // Purchasability: price must exist and not OOS without backorder and not RX-required
  const isPurchasable =
    selectedVariant?.price != null &&
    !outOfStock &&
    !rxRequired;

  // Unit price hint from "Pack Size" like "10 Tablets"
  const packLabel =
    selectedVariant?.options?.["Pack Size"] ||
    product?.options?.find((o) => o.title === "Pack Size")?.values?.[0];
  const packQty =
    typeof packLabel === "string" ? parseInt(packLabel.replace(/\D+/g, ""), 10) : NaN;
  const unitPriceText =
    priceMajor > 0 && Number.isFinite(packQty) && packQty > 1
      ? `${new Intl.NumberFormat(undefined, { style: "currency", currency }).format(
          priceMajor / packQty
        )} / tablet`
      : null;

  /* ---------- Analytics: view + recently viewed ---------- */
  useEffect(() => {
    if (!product?.id) return;
    const v = selectedVariant;

    // view_item event (fire once per mount or when variant first resolves)
    track("view_item", {
      item_id: v?.id ?? product.id,
      item_name: product.title,
      currency,
      price: toMajor(v?.price ?? 0),
      variant: v?.title ?? undefined,
      sku: v?.sku ?? undefined,
    });

    // Save to Recently Viewed (localStorage)
    try {
      if (typeof window === "undefined") return;
      const key = "recently_viewed_v1";
      const existing: any[] = JSON.parse(localStorage.getItem(key) || "[]");
      const entry = {
        id: product.id,
        title: product.title,
        handle: (product as any).handle || (product as any).slug || product.id,
        image: product.images?.[0]?.url || product.thumbnail || "/placeholder.svg",
        price: typeof v?.price === "number" ? toMajor(v.price) : null,
        currency: (v?.currency_code || "INR").toUpperCase(),
      };
      const deduped = [entry, ...existing.filter((e) => e.id !== entry.id)].slice(0, 20);
      localStorage.setItem(key, JSON.stringify(deduped));
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id, selectedVariant?.id]); // run when product/variant changes

  async function onAdd() {
    if (!selectedVariant || !isPurchasable) return;
    try {
      await add(selectedVariant.id, Math.max(1, qty));
      // Analytics: add_to_cart
      track("add_to_cart", {
        item_id: selectedVariant.id,
        item_name: product.title,
        price: priceMajor,
        quantity: qty,
        currency,
      });
    } catch {
      toast({ title: "Couldn’t add to cart", variant: "destructive" });
    }
  }

  async function onAddBundle(ids: string[]) {
    try {
      for (const id of ids) await add(id, 1);
      toast({ title: "Bundle added to cart" });
      track("add_bundle_to_cart", { ids, base_item_id: selectedVariant?.id ?? product.id });
    } catch {
      toast({ title: "Couldn’t add bundle", variant: "destructive" });
    }
  }

  function onUploadRx() {
    toast({
      title: "Upload prescription",
      description: "Open your prescription upload flow here.",
    });
  }

  async function onNotifySubmit(payload: { email: string; phone?: string }) {
    console.log("Notify request", {
      productId: product.id,
      variantId: selectedVariant?.id,
      ...payload,
    });
    toast({
      title: "We'll notify you",
      description: "You’ll get an alert when it’s back in stock.",
    });
    track("notify_me_submitted", {
      item_id: selectedVariant?.id ?? product.id,
      ...payload,
    });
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

      {/* Buy Box */}
      <div id="buybox-root">
        <BuyBox
          priceMajor={priceMajor}
          mrpMajor={mrpMajor}
          currency={currency}
          qty={qty}
          setQty={setQty}
          loading={busy}
          onAdd={onAdd}
          onBuyNow={isPurchasable ? () => {} : undefined}
          baseSubtotalMajor={cartSubtotalMajor}
          membershipPriceMajor={priceMajor * 0.9}
          etaText="Instant delivery in 2–4h"
          codText="Cash on delivery available"
          returnText="Hassle-free 7-day returns"
          supportText="24/7 customer support"
          pickupText="Pickup available at nearby stores"
          // flags/handlers
          isPurchasable={isPurchasable}
          rxRequired={rxRequired}
          outOfStock={outOfStock}
          onUploadRx={onUploadRx}
          unitPriceText={unitPriceText}
          extraActions={
            outOfStock ? (
              <NotifyMeDialog
                onSubmit={onNotifySubmit}
                trigger={
                  <button className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold hover:bg-slate-50">
                    Notify me via email/SMS
                  </button>
                }
              />
            ) : null
          }
        />
      </div>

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

      {/* Sticky bottom CTA */}
      <StickyCtaBar
        title={product.title}
        image={product.images?.[0]?.url || product.thumbnail || "/placeholder.svg"}
        priceMajor={priceMajor}
        currency={currency}
        qty={qty}
        setQty={setQty}
        onAdd={onAdd}
        onBuyNow={isPurchasable ? () => {} : undefined}
      />
    </div>
  );
}
