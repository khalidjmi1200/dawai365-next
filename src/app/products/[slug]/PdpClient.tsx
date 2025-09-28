// src/app/products/[slug]/PdpClient.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { UIProduct } from "@/types/product";
import { useCart } from "@/contexts/cart-context"; // <- matches our context export
import { toMajor } from "@/lib/money";
import { useToast } from "@/components/ui/use-toast";
import { track } from "@/lib/analytics";

import Stars from "@/components/ui/Stars";
import OptionPills from "@/components/products/OptionPills";
import OfferChips, { defaultOffers } from "@/components/products/OfferChips";
import PincodeCheck from "@/components/products/PincodeCheck";
import FbtReal from "@/components/products/FbtReal";
import PrescriptionUpload from "@/components/products/PrescriptionUpload";
import BuyBox from "@/components/products/BuyBox";
import StickyCtaBar from "@/components/products/StickyCtaBar";
import NotifyMeDialog from "@/components/products/NotifyMeDialog";
import dynamic from "next/dynamic";
import { fixMediaUrl } from "@/lib/media";

const DeliveryETA = dynamic(() => import("@/components/products/DeliveryETA"), { ssr: false });

type Props = { product: UIProduct };

// ---------- Normalizers ----------

type OptionValueLike = string | { value?: string | null } | null | undefined;

function toStringValues(values?: OptionValueLike[]): string[] {
  if (!Array.isArray(values)) return [];
  return values
    .map((v) => (typeof v === "string" ? v : v?.value ?? ""))
    .filter((v): v is string => !!v);
}

function buildUiOptions(p?: UIProduct) {
  return (p?.options ?? []).map((o: any) => ({
    id: o?.id ?? o?.title ?? Math.random().toString(36).slice(2),
    title: o?.title ?? "",
    values: toStringValues(o?.values),
  }));
}

function pickPriceAmount(v: any): number | undefined {
  // Medusa Store API with *variants.calculated_price
  const cp = v?.calculated_price;
  if (cp && typeof cp.calculated_amount === "number") return cp.calculated_amount;
  // Fallbacks for older shapes
  if (Array.isArray(v?.prices) && typeof v.prices[0]?.amount === "number") return v.prices[0].amount;
  if (typeof v?.price === "number") return v.price;
  return undefined;
}

function pickMrpAmount(v: any): number | undefined {
  const cp = v?.calculated_price;
  if (cp && typeof cp.original_amount === "number") return cp.original_amount;
  if (typeof v?.mrp === "number") return v.mrp;
  return undefined;
}

function pickCurrency(v: any): string {
  const cp = v?.calculated_price;
  return (
    cp?.calculated_currency_code ||
    v?.currency_code ||
    v?.prices?.[0]?.currency_code ||
    "INR"
  ).toUpperCase();
}

function buildUiVariants(p?: UIProduct) {
  return (p?.variants ?? []).map((v: any) => {
    const optionsDict = Object.fromEntries(
      (v?.options ?? [])
        .map((ov: any) => {
          const k = ov?.option?.title ?? ov?.title;
          const val = typeof ov?.value === "string" ? ov.value : (ov?.value ?? "");
          return k && val ? [k, val] : null;
        })
        .filter(Boolean) as [string, string][]
    );

    return {
      id: v?.id as string | undefined,
      options: optionsDict as Record<string, string>,
      // stock flags (default to available if not specified)
      in_stock: v?.in_stock ?? true,
      manage_inventory: !!v?.manage_inventory,
      allow_backorder: !!v?.allow_backorder,
      // pricing derived from calculated_price
      price: pickPriceAmount(v),
      mrp: pickMrpAmount(v),
      currency_code: pickCurrency(v),
      sku: v?.sku as string | undefined,
    };
  });
}

// --------------------------------

export default function PdpClient({ product }: Props) {
  const { cart, add, busy } = useCart(); // <— cart comes from context
  const { toast } = useToast();

  // cart subtotal shown in BuyBox (major units)
  const cartSubtotalMajor = toMajor(cart?.subtotal ?? 0);

  const uiOptions = useMemo(() => buildUiOptions(product), [product]);
  const uiVariants = useMemo(() => buildUiVariants(product), [product]);

  // Initial option selection
  const initialSelection = useMemo(() => {
    if (uiVariants?.[0]?.options) return { ...uiVariants[0].options };
    const obj: Record<string, string> = {};
    uiOptions.forEach((o) => (obj[o.title] = o.values?.[0] ?? ""));
    return obj;
  }, [uiOptions, uiVariants]);

  const [selected, setSelected] = useState<Record<string, string>>(initialSelection);
  const [qty, setQty] = useState(1);

  // Resolve selected variant
  const selectedVariant = useMemo(() => {
    if (!uiVariants.length) return undefined;
    return (
      uiVariants.find((v) =>
        Object.entries(v.options || {}).every(([k, val]) => selected[k] === val)
      ) || uiVariants[0]
    );
  }, [uiVariants, selected]);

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

  // Flags
  const rxRequired = product?.rx_required === true;

  // out-of-stock logic:
  // - If inventory is managed and in_stock is false and backorder not allowed -> out
  // - If inventory not managed, treat as purchasable by default (unless you want to gate it)
  const outOfStock =
    !!selectedVariant?.manage_inventory &&
    selectedVariant?.in_stock === false &&
    !selectedVariant?.allow_backorder;

  // Purchasability: must have a price, a variant id, not out of stock, and not RX-gated
  const isPurchasable =
    !!selectedVariant?.id &&
    selectedVariant?.price != null &&
    !outOfStock &&
    !rxRequired;

  // Unit price hint from "Pack Size"
  const packLabel =
    selectedVariant?.options?.["Pack Size"] ??
    uiOptions.find((o) => o.title === "Pack Size")?.values?.[0];
  const packQty =
    typeof packLabel === "string" ? parseInt(packLabel.replace(/\D+/g, ""), 10) : NaN;
  const unitPriceText =
    priceMajor > 0 && Number.isFinite(packQty) && packQty > 1
      ? `${new Intl.NumberFormat(undefined, { style: "currency", currency }).format(
          priceMajor / packQty
        )} / tablet`
      : null;

  // Analytics: view item
  const viewedRef = useRef(false);
  useEffect(() => {
    if (viewedRef.current) return;
    viewedRef.current = true;

    const first = uiVariants?.[0];
    const firstPriceMajor = typeof first?.price === "number" ? toMajor(first.price) : undefined;

    track("view_item", {
      item_id: (product as any).handle || (product as any).slug || product.id,
      item_name: product.title,
      price: firstPriceMajor,
      currency: (first?.currency_code || "INR").toUpperCase(),
    });
  }, [product, uiVariants]);

  // Analytics: variant selection
  const prevVariantId = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!selectedVariant?.id) return;
    if (prevVariantId.current && prevVariantId.current !== selectedVariant.id) {
      track("select_variant", {
        item_id: (product as any).handle || (product as any).slug || product.id,
        variant_id: selectedVariant.id,
        price: priceMajor,
        currency,
      });
    }
    prevVariantId.current = selectedVariant.id;
  }, [selectedVariant?.id, product, priceMajor, currency]);

  // Cart actions
  async function onAddTracked() {
    if (!selectedVariant || !isPurchasable) {
      if (rxRequired) {
        toast({ title: "Prescription required", description: "Please upload your prescription to proceed.", variant: "destructive" });
      }
      return;
    }
    try {
      await add(selectedVariant.id!, Math.max(1, qty));
      track("add_to_cart", {
        item_id: selectedVariant.id,
        item_name: product.title,
        price: priceMajor,
        currency,
        quantity: qty,
      });
    } catch {
      toast({ title: "Couldn’t add to cart", variant: "destructive" });
    }
  }

  async function onAddBundle(ids: string[]) {
    try {
      for (const id of ids) await add(id, 1);
      track("add_bundle_to_cart", {
        base_item_id: selectedVariant?.id ?? uiVariants?.[0]?.id ?? product.id,
        bundle_ids: ids,
      });
      toast({ title: "Bundle added to cart" });
    } catch {
      toast({ title: "Couldn’t add bundle", variant: "destructive" });
    }
  }

  const [showUpload, setShowUpload] = useState(false);

  function onUploadRx() {
    toast({
      title: "Coming Soon",
      description: "Prescription upload feature will be available soon.",
    });
  }

  function handleUploadComplete(fileUrl: string) {
    toast({
      title: "Prescription uploaded",
      description: "Your prescription is being reviewed by our pharmacist.",
    });
    setShowUpload(false);
  }

  async function onNotifySubmit(payload: { email: string; phone?: string }) {
    // TODO: POST this to your notify-me endpoint
    if (process.env.NODE_ENV === 'development') {
      console.log("Notify request", { productId: product.id, variantId: selectedVariant?.id, email: '[REDACTED]', phone: '[REDACTED]' });
    }
    toast({ title: "We'll notify you", description: "You’ll get an alert when it’s back in stock." });
  }

  const heroImage =
    fixMediaUrl(product.images?.[0]?.url) ||
    fixMediaUrl(product.thumbnail) ||
    "/placeholder.svg";

  return (
    <div className="space-y-3">
      {/* Title + rating */}
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h1 className="text-xl sm:text-2xl font-semibold leading-tight">{product.title}</h1>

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

        {product.subtitle && <p className="mt-0.5 text-slate-600 line-clamp-2">{product.subtitle}</p>}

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

      {/* Options */}
      {!!uiOptions.length && (
        <div className="space-y-2">
          {uiOptions.map((opt) => (
            <div key={opt.id ?? opt.title} className="flex items-center gap-3">
              <div className="text-sm font-medium text-slate-800 shrink-0 min-w-[84px]">
                {opt.title}
              </div>
              <OptionPills
                option={opt}
                selected={selected}
                setSelected={setSelected}
                variants={uiVariants}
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
          onAdd={onAddTracked}
          onBuyNow={isPurchasable ? () => {} : undefined} // TODO: add real buy-now flow
          baseSubtotalMajor={cartSubtotalMajor}
          membershipPriceMajor={priceMajor > 0 ? Math.max(0, Math.round(priceMajor * 0.9)) : 0}
          etaText="Instant delivery in 2–4h"
          codText="Cash on delivery available"
          returnText="Hassle-free 7-day returns"
          supportText="24/7 customer support"
          pickupText="Pickup available at nearby stores"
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
      <FbtReal
        base={{
          id: product.id,
          title: product.title,
          priceMajor,
          currency,
          image: heroImage,
        }}
        onAddBundle={onAddBundle}
      />

      {/* Sticky bottom CTA */}
      <StickyCtaBar
        title={product.title}
        image={heroImage}
        priceMajor={priceMajor}
        currency={currency}
        qty={qty}
        setQty={setQty}
        onAdd={onAddTracked}
        onBuyNow={isPurchasable ? () => {} : undefined}
      />


    </div>
  );
}
