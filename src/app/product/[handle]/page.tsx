"use client";

import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Star, Heart, Share2, ShoppingCart, Truck, Shield, RotateCcw,
  Phone, Plus, Minus, Check, BadgeCheck,
} from "lucide-react";

/* relative paths kept */
import { MOCK_PRODUCTS } from "../../../app/data/mock-products";
import MiniCartSticky from "../../../app/components/layout/cart/MiniCartSticky";

/* your UI kit (relative) */
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { Separator } from "../../components/ui/separator";
import { Button } from "../../components/ui/button";

/* helpers */
const PLACEHOLDER =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000"><rect width="100%" height="100%" fill="%23f3f4f6"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="32" fill="%239ca3af" font-family="system-ui, -apple-system, Segoe UI, Roboto">No image</text></svg>';

const HERO_MIN_H = "min-h-[560px]"; // same height for gallery & buy-box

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

/* tiny product card for the scroller */
function MiniCard({
  item,
}: {
  item: { id: string; handle: string; title: string; image?: string; price?: number; mrp?: number; subtitle?: string };
}) {
  return (
    <a
      href={`/product/${item.handle}`}
      className="snap-start w-[200px] shrink-0 rounded-xl border hover:shadow-sm transition"
    >
      <div className="aspect-[4/3] overflow-hidden rounded-t-xl bg-gray-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.image || PLACEHOLDER} alt={item.title} className="h-full w-full object-cover" />
      </div>
      <div className="p-3">
        <div className="text-[11px] text-gray-500 line-clamp-1">{item.subtitle || "\u00A0"}</div>
        <div className="text-sm font-semibold text-gray-900 line-clamp-2">{item.title}</div>
        <div className="mt-1 text-emerald-700 font-semibold">
          ₹{(((item.price ?? 0)) / 100).toFixed(2)}{" "}
          {item.mrp ? (
            <span className="ml-2 text-[11px] text-gray-400 line-through">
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

  /* bundle (frequently bought together) */
  const bundle = [
    { id: "b1", title: p.title, img: galleryImages[0] || p.image, price },
    { id: "b2", title: "Shaker Cup 25 oz", img: PLACEHOLDER, price: 2000 },
  ];
  const bundleTotal = bundle.reduce((s, it) => s + (it.price ?? 0), 0);

  /* recommendations for scroller */
  const alsoLike = useMemo(
    () => MOCK_PRODUCTS.filter(x => x.id !== p.id && x.tags?.some(t => p.tags?.includes(t))).slice(0, 10),
    [p]
  );

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 py-8 xl:max-w-7xl 2xl:max-w-[1400px]">
        {/* breadcrumb */}
        <nav className="mb-4 flex items-center gap-2 text-xs sm:text-sm text-gray-600">
          <Link href="/" className="hover:text-emerald-700">Home</Link><span>/</span>
          <Link href="/products" className="hover:text-emerald-700">Products</Link><span>/</span>
          <Link href={`/category/${(p as any).categoryHandle || p.type || "all"}`} className="hover:text-emerald-700">
            {(p as any).categoryName || p.type || "Category"}
          </Link>
          <span>/</span><span className="text-gray-900">{p.title}</span>
        </nav>

        {/* HERO — tighter gap between left & right */}
        <div className="grid items-stretch gap-6 xl:gap-8 lg:grid-cols-[minmax(0,720px)_420px]">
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
                      selectedImage === i ? "border-emerald-600" : "border-transparent hover:border-gray-300"
                    }`}
                    aria-pressed={selectedImage === i}
                    aria-label={`View image ${i + 1}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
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
                  {p.badge ? <Badge variant="destructive" className="uppercase tracking-wide">{p.badge}</Badge> : null}
                  {p.brand ? <span className="text-xs text-gray-500">{p.brand}</span> : null}
                </div>
                <h1 className="text-xl sm:text-2xl font-semibold leading-tight">{p.title}</h1>
                {(p as any).model ? <p className="text-xs text-gray-500">Model: {(p as any).model}</p> : null}
              </div>

              <div className="flex items-center gap-3">
                <StarsRow value={4.7} />
                <span className="text-sm font-medium">4.7</span>
                <Link href="#reviews" className="text-sm text-emerald-700 hover:underline">(35 reviews)</Link>
                <span className="ml-auto inline-flex items-center gap-1 text-[11px] text-emerald-700">
                  <BadgeCheck className="h-4 w-4" /> Verified pharmacy
                </span>
              </div>

              <div className="flex items-end gap-3">
                <span className="text-3xl font-bold text-emerald-700">₹{(price / 100).toFixed(2)}</span>
                {mrp && (
                  <>
                    <span className="text-lg text-gray-400 line-through">₹{(mrp / 100).toFixed(2)}</span>
                    <Badge variant="secondary" className="text-green-700 bg-green-100">
                      Save ₹{((mrp - price) / 100).toFixed(2)}
                    </Badge>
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
                  <Button size="lg" className="flex-1"><ShoppingCart className="mr-2 h-5 w-5" />Add to Cart</Button>
                  <Button variant="outline" size="lg" className="px-3" aria-label="Wishlist"><Heart className="h-5 w-5" /></Button>
                  <Button variant="outline" size="lg" className="px-3" aria-label="Share"><Share2 className="h-5 w-5" /></Button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-[12px]">
                <div className="flex items-center gap-2 rounded-xl border px-3 py-2"><Truck className="h-4 w-4 text-gray-500" />Fast delivery</div>
                <div className="flex items-center gap-2 rounded-xl border px-3 py-2"><Shield className="h-4 w-4 text-gray-500" />Secure payments</div>
                <div className="flex items-center gap-2 rounded-xl border px-3 py-2"><RotateCcw className="h-4 w-4 text-gray-500" />Easy returns</div>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <div className="text-gray-800/80">Deliver to:</div>
                    <div className="text-gray-500">India</div>
                  </div>
                  <Button variant="outline" size="sm">Change</Button>
                </div>
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                  Instant delivery in 20 mins
                </div>
                <div className="rounded-lg border px-3 py-2 text-xs text-gray-700">Pay in 4 interest-free • Min. order value applies</div>
                <div className="rounded-lg border px-3 py-2 text-xs text-gray-800/80">
                  <span className="font-medium">Need help?</span> Our specialists can guide you.
                  <div className="mt-2"><Button variant="outline" size="sm"><Phone className="mr-2 h-4 w-4" />Contact Support</Button></div>
                </div>
              </div>

              {/* Frequently bought together */}
              <div className="rounded-xl border p-3 mt-auto">
                <div className="text-sm font-semibold mb-2">Frequently bought together</div>
                <div className="flex items-center gap-3">
                  {bundle.map((it, idx) => (
                    <div key={it.id} className="flex items-center gap-2">
                      <div className="h-14 w-14 overflow-hidden rounded-lg bg-gray-100">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={it.img || PLACEHOLDER} alt={it.title} className="h-full w-full object-cover" />
                      </div>
                      {idx < bundle.length - 1 && <span className="text-lg text-gray-400 mx-1">+</span>}
                    </div>
                  ))}
                  <div className="ml-auto flex items-center gap-3">
                    <div className="text-sm">Total: <span className="font-semibold">₹{(bundleTotal / 100).toFixed(2)}</span></div>
                    <Button size="sm">Add All</Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* YOU MAY ALSO LIKE — compact horizontal scroller */}
          {alsoLike.length > 0 && (
            <div className="col-span-full -mt-1">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-base font-semibold">You may also like</h3>
                <div className="text-xs text-gray-500">Based on what customers bought</div>
              </div>
              <div className="overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <div className="flex gap-3 snap-x snap-mandatory">
                  {alsoLike.map((x) => (
                    <MiniCard key={x.id} item={x} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* OVERVIEW — spans full width; specs are in tabs only */}
          <Card className="rounded-2xl border col-span-full">
            <CardContent className="p-5">
              <h2 className="text-base font-semibold">Overview</h2>
              <p className="mt-2 text-sm text-gray-700">
                {p.description || "High-quality formulation with consistent efficacy and safety profile."}
              </p>

              {Array.isArray((p as any).composition) && (p as any).composition.length > 0 && (
                <>
                  <h3 className="mt-4 text-sm font-semibold text-gray-800">Composition</h3>
                  <ul className="mt-1 list-disc pl-5 text-sm text-gray-700">
                    {(p as any).composition.map((c: any, i: number) => (
                      <li key={i}>{c.api} — {c.strength}</li>
                    ))}
                  </ul>
                </>
              )}

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border p-4 text-sm text-gray-700">
                  <h4 className="font-semibold text-gray-800">Directions</h4>
                  <p className="mt-1">{(p as any).directions || "Use as directed by physician."}</p>
                </div>
                <div className="rounded-xl border p-4 text-sm text-gray-700">
                  <h4 className="font-semibold text-gray-800">Safety</h4>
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
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="description">Description</TabsTrigger>
            <TabsTrigger value="specs">Specifications</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            <TabsTrigger value="shipping">Shipping & Returns</TabsTrigger>
          </TabsList>

          <TabsContent value="description" className="mt-6">
            <Card>
              <CardHeader><CardTitle>Product Description</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-700 leading-relaxed">
                  {p.description || "Detailed description coming soon."}
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="specs" className="mt-6">
            <Card>
              <CardHeader><CardTitle>Technical Specifications</CardTitle></CardHeader>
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
                      <dd className="text-gray-700">{String(v)}</dd>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reviews" className="mt-6" id="reviews">
            <Card>
              <CardHeader><CardTitle>Customer Reviews</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-8">
                  <div className="text-center">
                    <div className="text-4xl font-bold">4.7</div>
                    <div className="flex items-center justify-center gap-1 my-1"><StarsRow value={4.7} /></div>
                    <div className="text-sm text-gray-600">35 reviews</div>
                  </div>
                  <div className="flex-1">
                    {[5,4,3,2,1].map(r => (
                      <div key={r} className="flex items-center gap-2 mb-1">
                        <span className="text-sm w-8">{r}★</span>
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div className="bg-yellow-400 h-2 rounded-full" style={{ width: `${r===5?70:r===4?20:r===3?5:r===2?3:2}%` }} />
                        </div>
                        <span className="text-sm text-gray-600 w-8">
                          {r===5?24:r===4?7:r===3?2:r===2?1:1}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <Button>Write a Review</Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="shipping" className="mt-6">
            <Card>
              <CardHeader><CardTitle>Shipping & Returns</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-semibold mb-2">Shipping Information</h4>
                  <ul className="space-y-1 text-gray-700">
                    <li>• Free standard shipping on eligible orders</li>
                    <li>• Express delivery available</li>
                    <li>• Standard delivery: 3–5 business days</li>
                    <li>• Express delivery: 1–2 business days</li>
                  </ul>
                </div>
                <Separator />
                <div>
                  <h4 className="font-semibold mb-2">Returns</h4>
                  <ul className="space-y-1 text-gray-700">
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
