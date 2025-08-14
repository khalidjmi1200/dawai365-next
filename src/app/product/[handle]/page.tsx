"use client";

import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Star, Heart, Share2, ShoppingCart, Truck, Shield, RotateCcw,
  Phone, Plus, Minus, Check, BadgeCheck,
} from "lucide-react";

import { MOCK_PRODUCTS } from "../../../app/data/mock-products";
import MiniCartSticky from "../../../app/components/layout/cart/MiniCartSticky";

import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { Separator } from "../../components/ui/separator";
import { Button } from "../../components/ui/button";

const PLACEHOLDER =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000"><rect width="100%" height="100%" fill="%23f3f4f6"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="32" fill="%239ca3af" font-family="system-ui, -apple-system, Segoe UI, Roboto">No image</text></svg>';

const HERO_MIN_H = "min-h-[560px]";

function StarsRow({ value }: { value: number }) {
  const full = Math.floor(value);
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`h-4 w-4 ${i < full ? "text-yellow-400 fill-current" : "text-gray-300"}`} />
      ))}
    </div>
  );
}

function MiniCard({
  item,
}: {
  item: { id: string; handle: string; title: string; image?: string; price?: number; mrp?: number; subtitle?: string };
}) {
  return (
    <a
      href={`/product/${item.handle}`}
      className="snap-start w-[220px] shrink-0 rounded-xl border hover:shadow-sm transition"
    >
      <div className="aspect-[4/3] overflow-hidden rounded-t-xl bg-gray-100">
        <img src={item.image || PLACEHOLDER} alt={item.title} className="h-full w-full object-cover" />
      </div>
      <div className="p-3">
        <div className="text-xs text-zinc-500 line-clamp-1">{item.subtitle || "\u00A0"}</div>
        <div className="text-sm font-semibold text-zinc-900 line-clamp-2">{item.title}</div>
        <div className="mt-1 text-emerald-700 font-semibold">
          ₹{(((item.price ?? 0)) / 100).toFixed(2)}{" "}
          {item.mrp ? (
            <span className="ml-2 text-[11px] text-zinc-400 line-through">
              ₹{((item.mrp ?? 0) / 100).toFixed(2)}
            </span>
          ) : null}
        </div>
      </div>
    </a>
  );
}

export default function ProductPage({ params }: { params: { handle: string } }) {
  const p = useMemo(() => MOCK_PRODUCTS.find(x => x.handle === params.handle), [params.handle]);
  if (!p) return notFound();

  const [selectedImage, setSelectedImage] = useState(0);
  const galleryImages = (p as any).images?.length ? (p as any).images : [p.image, p.image, p.image].filter(Boolean);
  const price = p.price ?? 0;
  const mrp = p.mrp ?? undefined;

  const bundle = [
    { id: "b1", title: p.title, img: galleryImages[0] || p.image, price },
    { id: "b2", title: "Shaker Cup 25 oz", img: PLACEHOLDER, price: 2000 },
  ];
  const bundleTotal = bundle.reduce((s, it) => s + (it.price ?? 0), 0);

  const alsoLike = useMemo(
    () => MOCK_PRODUCTS.filter(x => x.id !== p.id && x.tags?.some(t => p.tags?.includes(t))).slice(0, 10),
    [p]
  );

  return (
    <div className="min-h-screen">
      {/* bump the whole page’s base size + smoothing + darker body color */}
      <div className="container mx-auto px-4 sm:px-6 py-8 xl:max-w-7xl 2XL:max-w-[1400px] antialiased text-[15.5px] sm:text-[16px] text-zinc-800">
        {/* breadcrumb */}
        <nav className="mb-4 flex items-center gap-2 text-sm">
          <Link href="/" className="hover:text-emerald-700">Home</Link><span>/</span>
          <Link href="/products" className="hover:text-emerald-700">Products</Link><span>/</span>
          <Link href={`/category/${(p as any).categoryHandle || p.type || "all"}`} className="hover:text-emerald-700">
            {(p as any).categoryName || p.type || "Category"}
          </Link>
          <span>/</span><span className="text-zinc-900">{p.title}</span>
        </nav>

        {/* HERO */}
        <div className="grid items-stretch gap-5 xl:gap-7 lg:grid-cols-[minmax(0,720px)_420px]">
          {/* GALLERY */}
          <Card className={`rounded-2xl overflow-hidden col-start-1 h-full ${HERO_MIN_H}`}>
            <CardContent className="p-3 sm:p-4 h-full flex flex-col">
              <div className="rounded-xl bg-gray-100 overflow-hidden flex-1">
                <Image
                  src={galleryImages[selectedImage] || p.image || PLACEHOLDER}
                  alt={p.title}
                  width={1280}
                  height={800}
                  className="h-full w-full object-cover"
                  priority
                />
              </div>
              <div className="mt-2 grid grid-cols-5 gap-2">
                {(galleryImages?.length ? galleryImages : [p.image]).map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedImage(i)}
                    className={`aspect-[16/10] rounded-lg overflow-hidden border transition ${
                      selectedImage === i ? "border-emerald-600" : "border-transparent hover:border-zinc-300"
                    }`}
                    aria-pressed={selectedImage === i}
                    aria-label={`View image ${i + 1}`}
                  >
                    <img src={img || PLACEHOLDER} alt={`${p.title} ${i + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* BUY BOX */}
          <Card className={`rounded-2xl shadow-sm col-start-2 self-stretch h-full ${HERO_MIN_H}`}>
            <CardContent className="p-4 sm:p-5 space-y-5 flex h-full flex-col">
              <div>
                <div className="mb-1 flex items-center gap-2">
                  {p.badge ? <Badge variant="secondary" className="uppercase tracking-wide text-[11px]">{p.badge}</Badge> : null}
                  {p.brand ? <span className="text-sm text-zinc-500">{p.brand}</span> : null}
                </div>
                {/* bigger, crisp product title */}
                <h1 className="text-2xl sm:text-3xl font-semibold leading-tight tracking-tight text-zinc-900">{p.title}</h1>
                {(p as any).model ? <p className="text-sm text-zinc-500">Model: {(p as any).model}</p> : null}
              </div>

              <div className="flex items-center gap-3">
                <StarsRow value={4.7} />
                <span className="text-sm font-medium">4.7</span>
                <Link href="#reviews" className="text-sm text-emerald-700 hover:underline">(35 reviews)</Link>
                <span className="ml-auto inline-flex items-center gap-1 text-xs text-emerald-700">
                  <BadgeCheck className="h-4 w-4" /> Verified pharmacy
                </span>
              </div>

              {/* price much larger */}
              <div className="flex items-end gap-3">
                <span className="text-4xl font-bold text-emerald-700">₹{(p.price / 100).toFixed(2)}</span>
                {mrp && (
                  <>
                    <span className="text-lg text-zinc-400 line-through">₹{(mrp / 100).toFixed(2)}</span>
                    <Badge variant="secondary" className="text-emerald-700 bg-emerald-100">Save ₹{((mrp - p.price)/100).toFixed(2)}</Badge>
                  </>
                )}
              </div>

              {Array.isArray((p as any).variants) && (p as any).variants.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {(p as any).variants.map((v: any) => (
                    <button key={v.id} className="rounded-lg border px-3 py-1.5 text-sm hover:border-emerald-500" type="button">
                      {v.title}
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="text-sm font-medium">Quantity</div>
                  <div className="flex items-center rounded-xl border">
                    <Button variant="ghost" size="icon" aria-label="Decrease" disabled><Minus className="h-4 w-4" /></Button>
                    <span className="px-4 min-w-[56px] text-center">1</span>
                    <Button variant="ghost" size="icon" aria-label="Increase" disabled><Plus className="h-4 w-4" /></Button>
                  </div>
                  {p.inStock !== false ? (
                    <div className="ml-auto inline-flex items-center gap-1 text-emerald-700 text-sm">
                      <Check className="h-4 w-4" /> In stock
                    </div>
                  ) : <div className="ml-auto text-red-600 text-sm">Out of stock</div>}
                </div>

                <div className="flex gap-3">
                  <Button size="lg" className="flex-1 text-sm font-medium">
                    <ShoppingCart className="mr-2 h-5 w-5" />
                    Add to Cart
                  </Button>
                  <Button variant="outline" size="lg" className="px-3 text-sm" aria-label="Wishlist"><Heart className="h-5 w-5" /></Button>
                  <Button variant="outline" size="lg" className="px-3 text-sm" aria-label="Share"><Share2 className="h-5 w-5" /></Button>
                </div>
              </div>

              {/* service chips now text-sm */}
              <div className="grid grid-cols-3 gap-2 text-sm">
                <div className="flex items-center gap-2 rounded-xl border px-3 py-2"><Truck className="h-4 w-4 text-zinc-500" />Fast delivery</div>
                <div className="flex items-center gap-2 rounded-xl border px-3 py-2"><Shield className="h-4 w-4 text-zinc-500" />Secure payments</div>
                <div className="flex items-center gap-2 rounded-xl border px-3 py-2"><RotateCcw className="h-4 w-4 text-zinc-500" />Easy returns</div>
              </div>

              <Separator />

              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-zinc-700">Deliver to:</div>
                    <div className="text-zinc-500">India</div>
                  </div>
                  <Button variant="outline" size="sm" className="text-sm">Change</Button>
                </div>
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-900">
                  Instant delivery in 20 mins
                </div>
                <div className="rounded-lg border px-3 py-2 text-zinc-700">Pay in 4 interest-free • Min. order value applies</div>
                <div className="rounded-lg border px-3 py-2 text-zinc-800/80">
                  <span className="font-medium">Need help?</span> Our specialists can guide you.
                  <div className="mt-2"><Button variant="outline" size="sm" className="text-sm"><Phone className="mr-2 h-4 w-4" />Contact Support</Button></div>
                </div>
              </div>

              {/* Frequently bought together */}
              <div className="rounded-xl border p-3 mt-auto">
                <div className="text-base font-semibold mb-2">Frequently bought together</div>
                <div className="flex items-center gap-3">
                  {bundle.map((it, idx) => (
                    <div key={it.id} className="flex items-center gap-2">
                      <div className="h-14 w-14 overflow-hidden rounded-lg bg-gray-100">
                        <img src={it.img || PLACEHOLDER} alt={it.title} className="h-full w-full object-cover" />
                      </div>
                      {idx < bundle.length - 1 && <span className="text-lg text-zinc-400 mx-1">+</span>}
                    </div>
                  ))}
                  <div className="ml-auto flex items-center gap-3">
                    <div className="text-sm">Total: <span className="font-semibold">₹{(bundleTotal / 100).toFixed(2)}</span></div>
                    <Button size="sm" className="text-sm">Add All</Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* YOU MAY ALSO LIKE */}
          {alsoLike.length > 0 && (
            <div className="col-span-full -mt-1">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-lg font-semibold">You may also like</h3>
                <div className="text-xs text-zinc-500">Based on what customers bought</div>
              </div>
              <div className="overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <div className="flex gap-3 snap-x snap-mandatory">
                  {alsoLike.map((x) => <MiniCard key={x.id} item={x} />)}
                </div>
              </div>
            </div>
          )}

          {/* OVERVIEW full-width with larger body text & line-height */}
          <Card className="rounded-2xl border col-span-full">
            <CardContent className="p-5">
              <h2 className="text-lg font-semibold">Overview</h2>
              <p className="mt-2 text-[15px] leading-7 text-zinc-700">
                {p.description || "High-quality formulation with consistent efficacy and safety profile."}
              </p>

              {Array.isArray((p as any).composition) && (p as any).composition.length > 0 && (
                <>
                  <h3 className="mt-4 text-base font-semibold text-zinc-800">Composition</h3>
                  <ul className="mt-1 list-disc pl-5 text-[15px] leading-7 text-zinc-700">
                    {(p as any).composition.map((c: any, i: number) => (
                      <li key={i}>{c.api} — {c.strength}</li>
                    ))}
                  </ul>
                </>
              )}

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border p-4 text-[15px] leading-7 text-zinc-700">
                  <h4 className="font-semibold text-zinc-900">Directions</h4>
                  <p className="mt-1">{(p as any).directions || "Use as directed by physician."}</p>
                </div>
                <div className="rounded-xl border p-4 text-[15px] leading-7 text-zinc-700">
                  <h4 className="font-semibold text-zinc-900">Safety</h4>
                  <p className="mt-1">
                    {(p as any).warnings ||
                      "Read label carefully. Keep out of reach of children. Do not exceed recommended dose."}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* TABS */}
        <Tabs defaultValue="description" className="mt-10">
          <TabsList className="grid w-full grid-cols-4 text-sm">
            <TabsTrigger value="description">Description</TabsTrigger>
            <TabsTrigger value="specs">Specifications</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            <TabsTrigger value="shipping">Shipping & Returns</TabsTrigger>
          </TabsList>

          <TabsContent value="description" className="mt-6">
            <Card>
              <CardHeader><CardTitle className="text-lg">Product Description</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <p className="text-[15px] leading-7 text-zinc-700">
                  {p.description || "Detailed description coming soon."}
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="specs" className="mt-6">
            <Card>
              <CardHeader><CardTitle className="text-lg">Technical Specifications</CardTitle></CardHeader>
              <CardContent>
                <div className="divide-y">
                  {[
                    ["Form", (p as any).form || p.type],
                    ["Pack size", (p as any).pack],
                    ["Generic name", (p as any).genericName],
                    ["Strength", (p as any).strength],
                    ["Brand", p.brand],
                    ["Manufacturer", (p as any).manufacturer],
                    ["HS Code", (p as any).hsCode || (p as any).hs_code],
                    ["Country of origin", (p as any).originCountry || (p as any).origin_country],
                    ["Net weight", (p as any).weightNet],
                  ].filter(([, v]) => !!v).map(([k, v]) => (
                    <div key={String(k)} className="grid sm:grid-cols-[240px_1fr] gap-4 py-3">
                      <dt className="font-medium">{k}</dt>
                      <dd className="text-[15px] leading-7 text-zinc-700">{String(v)}</dd>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reviews" className="mt-6" id="reviews">
            <Card>
              <CardHeader><CardTitle className="text-lg">Customer Reviews</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-8">
                  <div className="text-center">
                    <div className="text-4xl font-bold">4.7</div>
                    <div className="flex items-center justify-center gap-1 my-1"><StarsRow value={4.7} /></div>
                    <div className="text-sm text-zinc-600">35 reviews</div>
                  </div>
                  <div className="flex-1">
                    {[5,4,3,2,1].map(r => (
                      <div key={r} className="flex items-center gap-2 mb-1">
                        <span className="text-sm w-8">{r}★</span>
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div className="bg-yellow-400 h-2 rounded-full" style={{ width: `${r===5?70:r===4?20:r===3?5:r===2?3:2}%` }} />
                        </div>
                        <span className="text-sm text-zinc-600 w-8">{r===5?24:r===4?7:r===3?2:r===2?1:1}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <Button className="text-sm">Write a Review</Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="shipping" className="mt-6">
            <Card>
              <CardHeader><CardTitle className="text-lg">Shipping & Returns</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-semibold mb-2">Shipping Information</h4>
                  <ul className="space-y-1 text-[15px] leading-7 text-zinc-700">
                    <li>• Free standard shipping on eligible orders</li>
                    <li>• Express delivery available</li>
                    <li>• Standard delivery: 3–5 business days</li>
                    <li>• Express delivery: 1–2 business days</li>
                  </ul>
                </div>
                <Separator />
                <div>
                  <h4 className="font-semibold mb-2">Returns</h4>
                  <ul className="space-y-1 text-[15px] leading-7 text-zinc-700">
                    <li>• 30-day return window from delivery date</li>
                    <li>• Items must be unopened & in original packaging</li>
                    <li>• Free return shipping for defective items</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <MiniCartSticky />
      </div>
    </div>
  );
}
