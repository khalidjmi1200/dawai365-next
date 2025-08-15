"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Button,
} from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  Star,
  Heart,
  Share2,
  ShoppingCart,
  Plus,
  Minus,
  Check,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

/* ---------------- Mock product data ---------------- */
const product = {
  id: 1,
  name: "Digital Blood Pressure Monitor",
  price: 89.99,
  originalPrice: 119.99,
  images: [
    "/placeholder.svg?height=560&width=560",
    "/placeholder.svg?height=560&width=560",
    "/placeholder.svg?height=560&width=560",
    "/placeholder.svg?height=560&width=560",
  ],
  rating: 4.8,
  reviews: 234,
  badge: "Best Seller",
  category: "Monitoring Devices",
  brand: "HealthTech",
  model: "HT-BP2024",
  inStock: true,
  stockCount: 15,
  description:
    "Professional-grade digital blood pressure monitor with advanced accuracy technology. Features a large LCD, memory for multiple users, and irregular heartbeat detection.",
  features: [
    "Clinically validated accuracy",
    "Large LCD display with backlight",
    "Memory storage for 2 users (120 readings each)",
    "Irregular heartbeat detection",
    "Average calculation of last 3 readings",
    "WHO classification indicator",
    "Auto power-off function",
    "Includes carrying case and batteries",
  ],
  specifications: {
    "Measurement Range": "Pressure: 0–300 mmHg, Pulse: 40–200 bpm",
    Accuracy: "±3 mmHg (pressure), ±5% (pulse)",
    Memory: "240 readings (120 per user)",
    "Cuff Size": "22–42 cm (8.7–16.5 in)",
    Power: "4×AA or AC adapter (included)",
    Dimensions: "13.2 × 10.1 × 6.4 cm",
    Weight: "320 g (without batteries)",
    Warranty: "3 years manufacturer warranty",
  },
};

/* ---- Reviews (unchanged) ---- */
const reviews = [
  {
    id: 1,
    name: "Dr. Sarah Johnson",
    rating: 5,
    date: "2024-01-15",
    verified: true,
    title: "Excellent accuracy and reliability",
    content:
      "I've been using this monitor in my practice and recommending it to patients. The accuracy is comparable to clinical-grade equipment.",
    helpful: 23,
  },
  {
    id: 2,
    name: "Michael Chen",
    rating: 5,
    date: "2024-01-10",
    verified: true,
    title: "Perfect for home monitoring",
    content:
      "Easy to use and very accurate. The large display is perfect for my elderly parents.",
    helpful: 18,
  },
  {
    id: 3,
    name: "Lisa Rodriguez",
    rating: 4,
    date: "2024-01-05",
    verified: true,
    title: "Good value for money",
    content:
      "Solid build quality and accurate readings. Only wish the buttons were slightly larger.",
    helpful: 12,
  },
];

/* ---- “Frequently bought together” mock ---- */
const fbt = [
  { id: "cuff", name: "Universal BP Cuff (22–42cm)", price: 14.99, image: "/placeholder.svg?height=96&width=96" },
  { id: "adapter", name: "AC Adapter 6V", price: 9.99, image: "/placeholder.svg?height=96&width=96" },
  { id: "case", name: "Hard Travel Case", price: 12.99, image: "/placeholder.svg?height=96&width=96" },
];

/* ---- “You may also like” mock ---- */
const youMayAlsoLike = [
  { id: 2, name: "Pulse Oximeter Pro", price: 45.99, image: "/placeholder.svg?height=220&width=220", rating: 4.9 },
  { id: 3, name: "Digital Thermometer", price: 24.99, image: "/placeholder.svg?height=220&width=220", rating: 4.7 },
  { id: 5, name: "Stethoscope Professional", price: 159.99, image: "/placeholder.svg?height=220&width=220", rating: 4.9 },
  { id: 6, name: "Infrared Thermometer", price: 39.99, image: "/placeholder.svg?height=220&width=220", rating: 4.6 },
  { id: 7, name: "Nebulizer Compact", price: 59.99, image: "/placeholder.svg?height=220&width=220", rating: 4.8 },
];

export default function ProductPage() {
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const discount = (product.originalPrice - product.price).toFixed(2);

  /* --- FBT state --- */
  const [checked, setChecked] = useState<Record<string, boolean>>({
    cuff: true,
    adapter: true,
    case: false,
  });

  const fbtSelected = useMemo(
    () => fbt.filter((i) => checked[i.id]),
    [checked]
  );
  const fbtTotal = useMemo(
    () => fbtSelected.reduce((sum, i) => sum + i.price, product.price),
    [fbtSelected]
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/" className="hover:underline">Home</Link>
          <span>/</span>
          <Link href="/products" className="hover:underline">Products</Link>
          <span>/</span>
          <Link href={`/categories/${product.category.toLowerCase()}`} className="hover:underline">
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-foreground">{product.name}</span>
        </nav>

        {/* ====== TOP GRID (more compact media) ====== */}
        <div className="mb-10 grid gap-8 lg:grid-cols-[520px_minmax(0,1fr)]">
          {/* Media column */}
          <div className="space-y-3">
            {/* main image: slightly wide rectangle instead of huge square */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border bg-muted/30">
              <Image
                src={product.images[selectedImage] || "/placeholder.svg"}
                alt={product.name}
                fill
                sizes="(min-width: 1024px) 520px, 100vw"
                className="object-cover"
                priority
              />
            </div>

            {/* Thumbnails */}
            <div className="grid grid-cols-5 gap-2">
              {product.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`relative aspect-square overflow-hidden rounded-lg border transition ${
                    selectedImage === index ? "ring-2 ring-ring" : "hover:shadow-sm"
                  }`}
                  aria-label={`Image ${index + 1}`}
                >
                  <Image
                    src={image || "/placeholder.svg"}
                    alt={`${product.name} view ${index + 1}`}
                    fill
                    sizes="100px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Buy box */}
          <div className="space-y-5">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <Badge className="bg-red-500 hover:bg-red-500">{product.badge}</Badge>
                <span className="text-sm text-muted-foreground">{product.brand}</span>
              </div>
              <h1 className="mb-1 text-3xl font-bold">{product.name}</h1>
              <p className="text-sm text-muted-foreground">Model: {product.model}</p>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.floor(product.rating) ? "text-yellow-400 fill-current" : "text-gray-300"
                    }`}
                  />
                ))}
                <span className="ml-1 text-sm font-semibold">{product.rating}</span>
              </div>
              <Link href="#reviews" className="text-sm text-primary hover:underline">
                ({product.reviews} reviews)
              </Link>
            </div>

            {/* Price row */}
            <div className="flex items-center gap-3">
              <span className="text-4xl font-bold text-primary">${product.price}</span>
              <span className="text-lg text-muted-foreground line-through">${product.originalPrice}</span>
              <Badge variant="secondary" className="bg-green-100 text-green-700">
                Save ${discount}
              </Badge>
            </div>

            {/* Stock */}
            <div className="flex items-center gap-2">
              {product.inStock ? (
                <>
                  <Check className="h-5 w-5 text-green-600" />
                  <span className="font-medium text-green-600">In Stock</span>
                  <span className="text-muted-foreground">({product.stockCount} available)</span>
                </>
              ) : (
                <span className="font-medium text-destructive">Out of Stock</span>
              )}
            </div>

            {/* Quantity + CTAs */}
            <div className="space-y-3">
              <div className="flex items-center gap-4">
                <label className="text-sm font-medium">Quantity:</label>
                <div className="flex items-center rounded-lg border">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="min-w-[48px] px-3 py-2 text-center">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setQuantity(Math.min(product.stockCount, quantity + 1))}
                    disabled={quantity >= product.stockCount}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="flex gap-3">
                <Button size="lg" className="flex-1" disabled={!product.inStock}>
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  Add to Cart
                </Button>
                <Button variant="outline" size="lg">
                  <Heart className="mr-2 h-5 w-5" />
                  Wishlist
                </Button>
                <Button variant="outline" size="lg">
                  <Share2 className="mr-2 h-5 w-5" />
                  Share
                </Button>
              </div>
            </div>

            {/* Key features (top 4) */}
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">Key Features</h3>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {product.features.slice(0, 4).map((feature, index) => (
                  <li key={index} className="flex items-center gap-2 text-sm text-foreground">
                    <Check className="h-4 w-4 text-green-600" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            {/* ================= Frequently Bought Together (replaces Contact Support) ================ */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Frequently Bought Together</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-col gap-3">
                  {/* Main product row */}
                  <FbtRow
                    image="/placeholder.svg?height=96&width=96"
                    name={product.name}
                    price={product.price}
                    locked
                  />
                  {/* Add-ons */}
                  {fbt.map((i) => (
                    <FbtRow
                      key={i.id}
                      image={i.image}
                      name={i.name}
                      price={i.price}
                      checked={checked[i.id]}
                      onToggle={() =>
                        setChecked((s) => ({ ...s, [i.id]: !s[i.id] }))
                      }
                    />
                  ))}
                </div>

                <div className="flex items-center justify-between rounded-lg bg-muted p-3">
                  <div className="text-sm">
                    <span className="text-muted-foreground">Total: </span>
                    <span className="text-lg font-semibold">${fbtTotal.toFixed(2)}</span>
                  </div>
                  <Button size="sm">
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    Add all to cart
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* ================= Product Details Tabs ================= */}
        <Tabs defaultValue="description" className="mb-10">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="description">Description</TabsTrigger>
            <TabsTrigger value="specifications">Specifications</TabsTrigger>
            <TabsTrigger value="reviews">Reviews ({product.reviews})</TabsTrigger>
            <TabsTrigger value="shipping">Shipping & Returns</TabsTrigger>
          </TabsList>

          {/* Description */}
          <TabsContent value="description" className="mt-5">
            <Card>
              <CardHeader>
                <CardTitle>Product Description</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="leading-relaxed text-muted-foreground">{product.description}</p>
                <div>
                  <h4 className="mb-2 font-semibold">Complete Feature List</h4>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {product.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm">
                        <Check className="h-4 w-4 text-green-600" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Compact specs table */}
          <TabsContent value="specifications" className="mt-5">
            <Card>
              <CardHeader>
                <CardTitle>Technical Specifications</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                  {Object.entries(product.specifications).map(([k, v]) => (
                    <div key={k} className="rounded-lg border p-3">
                      <dt className="text-xs uppercase text-muted-foreground">{k}</dt>
                      <dd className="mt-1 text-sm">{v}</dd>
                    </div>
                  ))}
                </dl>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reviews */}
          <TabsContent value="reviews" className="mt-5" id="reviews">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Customer Reviews</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="mb-5 flex items-center gap-8">
                    <div className="text-center">
                      <div className="text-4xl font-bold">{product.rating}</div>
                      <div className="mb-1 flex items-center justify-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-5 w-5 ${
                              i < Math.floor(product.rating) ? "text-yellow-400 fill-current" : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <div className="text-sm text-muted-foreground">{product.reviews} reviews</div>
                    </div>
                    <div className="flex-1">
                      {[5, 4, 3, 2, 1].map((rating) => (
                        <div key={rating} className="mb-1 flex items-center gap-2">
                          <span className="w-8 text-sm">{rating}★</span>
                          <div className="h-2 flex-1 rounded-full bg-muted">
                            <div
                              className="h-2 rounded-full bg-yellow-400"
                              style={{
                                width: `${rating === 5 ? 70 : rating === 4 ? 20 : rating === 3 ? 5 : rating === 2 ? 3 : 2}%`,
                              }}
                            />
                          </div>
                          <span className="w-8 text-sm text-muted-foreground">
                            {rating === 5 ? 164 : rating === 4 ? 47 : rating === 3 ? 12 : rating === 2 ? 7 : 4}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <Button size="sm">Write a Review</Button>
                </CardContent>
              </Card>

              {/* Individual reviews */}
              <div className="space-y-4">
                {reviews.map((r) => (
                  <Card key={r.id}>
                    <CardContent className="p-6">
                      <div className="mb-2 flex items-start justify-between">
                        <div>
                          <div className="mb-1 flex items-center gap-2">
                            <span className="font-medium">{r.name}</span>
                            {r.verified && <Badge variant="secondary" className="text-xs">Verified Purchase</Badge>}
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-4 w-4 ${i < r.rating ? "text-yellow-400 fill-current" : "text-gray-300"}`}
                                />
                              ))}
                            </div>
                            <span className="text-sm text-muted-foreground">{r.date}</span>
                          </div>
                        </div>
                      </div>
                      <h4 className="mb-1 font-medium">{r.title}</h4>
                      <p className="mb-3 text-muted-foreground">{r.content}</p>
                      <div className="flex items-center gap-4 text-sm">
                        <button className="text-muted-foreground hover:text-foreground">Helpful ({r.helpful})</button>
                        <button className="text-muted-foreground hover:text-foreground">Report</button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Shipping & returns */}
          <TabsContent value="shipping" className="mt-5">
            <Card>
              <CardHeader>
                <CardTitle>Shipping & Returns</CardTitle>
              </CardHeader>
            </Card>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader className="pb-1">
                  <CardTitle className="text-base">Shipping</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1 text-sm text-muted-foreground">
                  <p>• Free standard shipping on orders over $75</p>
                  <p>• Express shipping available for $9.99</p>
                  <p>• Standard: 3–5 business days</p>
                  <p>• Express: 1–2 business days</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-1">
                  <CardTitle className="text-base">Returns</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1 text-sm text-muted-foreground">
                  <p>• 30-day return window</p>
                  <p>• Items unused & in original packaging</p>
                  <p>• Free return shipping for defects</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-1">
                  <CardTitle className="text-base">Warranty</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1 text-sm text-muted-foreground">
                  <p>• 3-year manufacturer warranty</p>
                  <p>• Covers manufacturing defects</p>
                  <p>• 24/7 technical support included</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* ================= You May Also Like (slider) ================= */}
        <section className="mb-16">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-2xl font-bold">You May Also Like</h2>
            <SliderButtons targetId="ymal-slider" />
          </div>
          <div id="ymal-slider" className="group relative overflow-hidden">
            <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2">
              {youMayAlsoLike.map((p) => (
                <Card key={p.id} className="min-w-[240px] snap-start transition-shadow hover:shadow-md">
                  <CardHeader className="p-0">
                    <div className="relative h-40 w-full overflow-hidden rounded-t-lg">
                      <Image
                        src={p.image || "/placeholder.svg"}
                        alt={p.name}
                        fill
                        sizes="240px"
                        className="object-cover"
                      />
                    </div>
                  </CardHeader>
                  <CardContent className="p-4">
                    <Link href={`/products/${p.id}`}>
                      <h3 className="line-clamp-2 font-medium hover:text-primary">{p.name}</h3>
                    </Link>
                    <div className="mt-1 flex items-center gap-2">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${
                              i < Math.floor(p.rating) ? "text-yellow-400 fill-current" : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-muted-foreground">{p.rating}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-lg font-semibold text-primary">${p.price}</span>
                      <Button size="sm">
                        <ShoppingCart className="mr-1.5 h-4 w-4" />
                        Add
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <Separator />
        <footer className="py-10 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Dawai365. All rights reserved.
        </footer>
      </div>
    </div>
  );
}

/* ===== Helper components ===== */

function FbtRow({
  image,
  name,
  price,
  checked,
  onToggle,
  locked,
}: {
  image: string;
  name: string;
  price: number;
  checked?: boolean;
  onToggle?: () => void;
  locked?: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      {!locked ? (
        <input
          type="checkbox"
          className="h-4 w-4 accent-primary"
          checked={!!checked}
          onChange={onToggle}
        />
      ) : (
        <div className="h-4 w-4" />
      )}
      <div className="relative h-12 w-12 overflow-hidden rounded-md border bg-white">
        <Image src={image} alt={name} fill sizes="48px" className="object-cover" />
      </div>
      <div className="flex-1">
        <div className="line-clamp-1 text-sm">{name}</div>
        <div className="text-xs text-muted-foreground">{locked ? "Main item" : "Add-on"}</div>
      </div>
      <div className="text-sm font-semibold">${price.toFixed(2)}</div>
    </div>
  );
}

function SliderButtons({ targetId }: { targetId: string }) {
  // simple scroll controls for the horizontal list
  const scroll = (dir: "left" | "right") => {
    const el = document.getElementById(targetId);
    const container = el?.querySelector("div.overflow-x-auto") as HTMLDivElement | null;
    if (!container) return;
    const delta = dir === "left" ? -300 : 300;
    container.scrollBy({ left: delta, behavior: "smooth" });
  };
  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="icon" onClick={() => scroll("left")} aria-label="Prev">
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <Button variant="outline" size="icon" onClick={() => scroll("right")} aria-label="Next">
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
