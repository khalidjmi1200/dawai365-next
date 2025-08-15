"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

/** ---- Static MOCK ---- */
type Variant = { id: string; strength?: string; pack?: string; mrp: number; price: number; stock: number };
type Rating = { value: number; count: number };

const LOCAL_IMAGES = ["/pdp/hero-1.png", "/pdp/hero-2.png", "/pdp/hero-3.png"];

const MOCK = {
  title: "Dawai Paracetamol",
  genericName: "Paracetamol",
  form: "Tablet",
  rxRequired: false,
  composition: [{ api: "Paracetamol", strength: "500 mg" }],
  directions:
    "Adults: 1 tablet every 4–6 hours as needed. Do not exceed 4 g/day. Follow doctor/pharmacist advice.",
  warnings: [
    "Do not use with other paracetamol-containing products.",
    "Consult physician in liver disease or chronic alcohol use.",
    "Not for prolonged use without medical supervision.",
  ],
  interactions: ["Warfarin (monitor INR)", "Enzyme inducers (may affect levels)"],
  sideEffects: ["Nausea", "Rash (rare)", "Liver enzyme elevation (rare)"],
  storage: "Store below 25°C. Keep out of reach of children.",
  manufacturer: { name: "Dawai Pharma Pvt. Ltd.", address: "Mumbai, IN", license: "MFG/2025/12345" },
  hsCode: "30049099",
  originCountry: "India",
  rating: { value: 4.6, count: 892 } as Rating,
  highlights: ["Fast fever relief", "Gentle on stomach", "Doctor recommended"],
  leafletUrl: "https://www.medicines.org.uk/emc/files/pil.10459.pdf",
  images: LOCAL_IMAGES,
  variants: [
    { id: "v1", strength: "500 mg", pack: "10 tablets", mrp: 4900, price: 3900, stock: 42 },
    { id: "v2", strength: "500 mg", pack: "15 tablets", mrp: 6900, price: 5400, stock: 18 },
    { id: "v3", strength: "650 mg", pack: "10 tablets", mrp: 5900, price: 4700, stock: 0 },
  ] as Variant[],
};

const money = (cents: number) => "₹" + (cents / 100).toFixed(2);

export default function PDPDemoPage() {
  // Media
  const [hero, setHero] = useState(MOCK.images[0]);

  // Variants
  const [selectedStrength, setSelectedStrength] = useState<string | undefined>(MOCK.variants[0]?.strength);
  const [selectedPack, setSelectedPack] = useState<string | undefined>(MOCK.variants[0]?.pack);

  const strengths = useMemo(
    () => Array.from(new Set(MOCK.variants.map(v => v.strength).filter(Boolean))) as string[],
    []
  );
  const packs = useMemo(() => {
    const relevant = MOCK.variants.filter(v => (selectedStrength ? v.strength === selectedStrength : true));
    return Array.from(new Set(relevant.map(v => v.pack).filter(Boolean))) as string[];
  }, [selectedStrength]);

  const selectedVariant: Variant | undefined = useMemo(() => {
    return MOCK.variants.find(v => v.strength === selectedStrength && v.pack === selectedPack) ?? MOCK.variants[0];
  }, [selectedStrength, selectedPack]);

  // Qty / PIN / Rx
  const [qty, setQty] = useState(1);
  const [pin, setPin] = useState("");
  const [pinOk, setPinOk] = useState<boolean | null>(null);
  const checkPin = () => setPinOk(/^[0-9]{6}$/.test(pin.trim()));
  const [rxFile, setRxFile] = useState<File | null>(null);

  const hasDiscount = selectedVariant && selectedVariant.mrp > selectedVariant.price;
  const discountPct = selectedVariant ? Math.round((1 - selectedVariant.price / selectedVariant.mrp) * 100) : 0;
  const canBuy = !!selectedVariant && selectedVariant.stock > 0 && (!MOCK.rxRequired || !!rxFile);

  const onSelectStrength = (s: string) => {
    setSelectedStrength(s);
    const availablePacks = MOCK.variants.filter(v => v.strength === s).map(v => v.pack).filter(Boolean) as string[];
    if (!availablePacks.includes(selectedPack || "")) setSelectedPack(availablePacks[0]);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-2 text-sm text-neutral-500">
        <a href="/" className="hover:underline">Home</a>
        <span>/</span>
        <a href="/category/otc" className="hover:underline">OTC</a>
        <span>/</span>
        <span aria-current="page" className="text-neutral-700">{MOCK.title}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-[1fr_420px]">
        {/* Media */}
        <section aria-label="Product media">
          {/* Lock aspect ratio to prevent layout jumps */}
          <div className="relative aspect-square overflow-hidden rounded-2xl border bg-white">
            <Image
              src={hero}
              alt={`${MOCK.title} main image`}
              fill
              sizes="(min-width: 1024px) 600px, 100vw"
              className="object-cover"
              priority
              onError={() => setHero(MOCK.images[0])}
            />
            {MOCK.rxRequired && (
              <span className="absolute left-3 top-3 rounded-full bg-sky-500 px-2.5 py-1 text-xs font-semibold text-white shadow">
                Rx
              </span>
            )}
          </div>

          {/* Thumbs — fixed size, consistent layout */}
          <div className="mt-3 flex flex-wrap gap-3">
            {MOCK.images.map((src) => (
              <button
                key={src}
                onClick={() => setHero(src)}
                type="button"
                className={`relative overflow-hidden rounded-xl border bg-white p-1 transition ${
                  hero === src ? "ring-2 ring-black" : "hover:shadow"
                }`}
                aria-label="Thumbnail"
              >
                <div className="relative h-20 w-20">
                  <Image
                    src={src}
                    alt="Thumbnail"
                    fill
                    sizes="80px"
                    className="rounded-lg object-cover"
                    onError={(e) => {
                      // if ever using remote images, guard failures
                      (e.target as HTMLImageElement).src = MOCK.images[0];
                    }}
                  />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Buy Box */}
        <aside className="sticky top-4 space-y-4 rounded-2xl border bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-semibold">{MOCK.title}</h1>
          <p className="text-sm text-neutral-600">
            {MOCK.genericName} • {MOCK.form} • {selectedVariant?.strength} • {selectedVariant?.pack}
          </p>

          {/* Rating */}
          <div className="flex items-center gap-2 text-neutral-700">
            <span className="material-symbols-rounded" aria-hidden>star</span>
            <strong>{MOCK.rating.value.toFixed(1)}</strong>
            <span className="text-sm text-neutral-500">
              ({MOCK.rating.count.toLocaleString()} reviews)
            </span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold">{money(selectedVariant?.price ?? 0)}</span>
            {hasDiscount && (
              <>
                <span className="text-neutral-400 line-through">{money(selectedVariant!.mrp)}</span>
                <span className="text-sm font-semibold text-emerald-600">Save {discountPct}%</span>
              </>
            )}
          </div>

          {/* Highlights */}
          <ul className="grid grid-cols-2 gap-2 text-sm text-neutral-800">
            {MOCK.highlights.map(h => (
              <li key={h} className="flex items-center gap-2">
                <span className="material-symbols-rounded" aria-hidden>check_circle</span>{h}
              </li>
            ))}
          </ul>

          {/* Pincode */}
          <div className="border-t pt-3">
            <label htmlFor="pin" className="mb-1 block text-xs text-neutral-600">Delivery to</label>
            <div className="flex gap-2">
              <input
                id="pin"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                onBlur={checkPin}
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter pincode"
                className="flex-1 rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black"
              />
              <button onClick={checkPin} className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white">
                Check
              </button>
            </div>
            {pinOk === true && (
              <div className="mt-2 flex items-center gap-2 text-sm text-emerald-700">
                <span className="material-symbols-rounded" aria-hidden>local_shipping</span>
                Delivery in 1–3 days
              </div>
            )}
            {pinOk === false && (
              <div className="mt-2 flex items-center gap-2 text-sm text-red-700">
                <span className="material-symbols-rounded" aria-hidden>error</span>
                Sorry, not serviceable
              </div>
            )}
          </div>

          {/* Variants */}
          {strengths.length ? (
            <div>
              <div className="mb-1 text-xs text-neutral-600">Strength</div>
              <div className="flex flex-wrap gap-2">
                {strengths.map(s => (
                  <button
                    key={s}
                    onClick={() => onSelectStrength(s)}
                    className={`rounded-full border px-3 py-1.5 text-sm ${
                      s === selectedStrength ? "border-black bg-black text-white" : "hover:bg-neutral-50"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {packs.length ? (
            <div>
              <div className="mb-1 text-xs text-neutral-600">Pack</div>
              <div className="flex flex-wrap gap-2">
                {packs.map(pk => (
                  <button
                    key={pk}
                    onClick={() => setSelectedPack(pk)}
                    className={`rounded-full border px-3 py-1.5 text-sm ${
                      pk === selectedPack ? "border-black bg-black text-white" : "hover:bg-neutral-50"
                    }`}
                  >
                    {pk}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {/* Rx gating */}
          {MOCK.rxRequired && (
            <div className="rounded-xl border p-3">
              <div className="mb-2 flex items-start gap-2">
                <span className="material-symbols-rounded" aria-hidden>clinical_notes</span>
                <div>
                  <div className="font-medium">Prescription required</div>
                  <div className="text-sm text-neutral-600">Upload a valid prescription to enable purchase</div>
                </div>
              </div>
              <input type="file" accept="image/*,.pdf" onChange={(e) => setRxFile(e.target.files?.[0] || null)} />
              {rxFile && <div className="mt-1 text-sm text-neutral-600">{rxFile.name}</div>}
            </div>
          )}

          {/* Qty + CTA */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border p-1">
              <button onClick={() => setQty(q => Math.max(1, q - 1))} className="h-9 w-9 rounded-lg bg-neutral-100 text-lg" aria-label="Decrease quantity">–</button>
              <input readOnly value={qty} className="w-12 border-0 bg-transparent text-center font-semibold" aria-label="Quantity" />
              <button onClick={() => setQty(q => Math.min(99, q + 1))} className="h-9 w-9 rounded-lg bg-neutral-100 text-lg" aria-label="Increase quantity">+</button>
            </div>

            <button
              disabled={!canBuy}
              onClick={() => alert("Added to cart (demo)!")}
              className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-xl text-white ${canBuy ? "bg-black hover:opacity-90" : "bg-neutral-300"}`}
            >
              <span className="material-symbols-rounded" aria-hidden>shopping_cart</span>
              Add to Cart
            </button>
          </div>

          {/* Trust chips */}
          <ul className="grid grid-cols-2 gap-2 pt-3 text-sm text-neutral-700">
            <li className="flex items-center gap-2"><span className="material-symbols-rounded" aria-hidden>verified</span> Genuine medicines</li>
            <li className="flex items-center gap-2"><span className="material-symbols-rounded" aria-hidden>lock</span> Secure payments</li>
            <li className="flex items-center gap-2"><span className="material-symbols-rounded" aria-hidden>local_shipping</span> Fast delivery</li>
            <li className="flex items-center gap-2"><span className="material-symbols-rounded" aria-hidden>assignment_return</span> Easy returns</li>
          </ul>

          <div className="flex items-center gap-2 text-xs text-neutral-600">
            <span className="material-symbols-rounded" aria-hidden>approval_delegation</span>
            License: {MOCK.manufacturer.license}
          </div>
        </aside>
      </div>

      {/* Tabs */}
      <section className="mt-10">
        <Tabs />
      </section>

      <div className="mt-6 rounded-xl border bg-neutral-50 p-3 text-sm text-neutral-700">
        <strong>Disclaimer:</strong> The content is for informational purposes only and is not a substitute for professional medical advice.
      </div>
    </div>
  );
}

function Tabs() {
  type TabKey =
    | "overview" | "composition" | "dosage" | "warnings"
    | "interactions" | "sidefx" | "storage" | "manufacturer"
    | "leaflet" | "reviews" | "qa";

  const [active, setActive] = useState<TabKey>("overview");
  const btn = (key: TabKey, label: string) => (
    <button
      key={key}
      onClick={() => setActive(key)}
      className={`rounded-lg border px-3 py-2 text-sm font-semibold ${
        active === key ? "border-black bg-black text-white" : "text-neutral-700 hover:bg-neutral-50"
      }`}
      role="tab"
      aria-selected={active === key}
    >
      {label}
    </button>
  );

  return (
    <>
      <div className="flex flex-wrap gap-2 border-b pb-2" role="tablist" aria-label="Product information">
        {btn("overview", "Overview")}
        {btn("composition", "Composition")}
        {btn("dosage", "Dosage")}
        {btn("warnings", "Warnings")}
        {btn("interactions", "Interactions")}
        {btn("sidefx", "Side Effects")}
        {btn("storage", "Storage")}
        {btn("manufacturer", "Manufacturer")}
        {btn("leaflet", "Leaflet")}
        {btn("reviews", "Reviews")}
        {btn("qa", "Q&A")}
      </div>

      <div className="pt-4">
        <article>
          <h2 className="mb-2 text-lg font-semibold">Overview</h2>
          <p className="text-sm text-neutral-800">{MOCK.directions}</p>
        </article>
      </div>
    </>
  );
}
