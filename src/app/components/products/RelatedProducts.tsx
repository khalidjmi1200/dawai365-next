// src/components/products/RelatedProducts.tsx
import { headers } from "next/headers";
import RelatedRailClient from "@/components/products/RelatedRailClient";

type Img = { url: string; alt?: string | null };
type Variant = { price: number | null; currency_code: string | null; mrp?: number | null };
export type RelatedItem = {
  id: string;
  title: string;
  handle?: string;
  slug?: string;
  images?: Img[];
  thumbnail?: string | null;
  variants?: Variant[];
  collection?: { id: string; title: string } | null;
  tags?: string[];
};

export default async function RelatedProducts({ product }: { product: RelatedItem }) {
  const items = await getRelated(product);
  if (!items.length) return null;

  return (
    <section aria-label="Related products" className="relative">
      <h2 className="mb-3 text-base font-semibold">You may also like</h2>
      <RelatedRailClient items={items} />
    </section>
  );
}

async function getRelated(product: RelatedItem): Promise<RelatedItem[]> {
  try {
    const base = await getBaseUrl();
    const url = new URL("/api/search/products", base);
    url.searchParams.set("limit", "12");

    if (product?.collection?.id) {
      url.searchParams.set("collection_id", product.collection.id);
    } else if (product?.tags?.length) {
      url.searchParams.set("q", product.tags.slice(0, 2).join(" "));
    }

    const res = await fetch(url.toString(), { cache: "no-store" });
    if (!res.ok) throw new Error(`search ${res.status}`);

    const data = (await res.json()) as { products?: RelatedItem[] };
    let items = (data.products || []).filter((p) => p.id !== product.id);

    const seen = new Set<string>();
    items = items.filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true))).slice(0, 12);

    return items.length ? items : dummyProducts();
  } catch {
    return dummyProducts();
  }
}

async function getBaseUrl() {
  const h = await headers();
  const proto = h.get("x-forwarded-proto") ?? "http";
  const host = h.get("x-forwarded-host") ?? h.get("host");
  
  // Validate protocol and host to prevent SSRF
  if (!['http', 'https'].includes(proto)) {
    throw new Error('Invalid protocol');
  }
  
  if (!host || !/^[a-zA-Z0-9.-]+(?::[0-9]+)?$/.test(host)) {
    throw new Error('Invalid host');
  }
  
  return `${proto}://${host}`;
}

/* ---------------- Dummy fallback ---------------- */
function dummyProducts(): RelatedItem[] {
  const INR = "INR";
  return [
    { id: "dummy-1", title: "Digital Thermometer", handle: "digital-thermometer", images: [{ url: "/placeholder.svg" }], variants: [{ price: 24900, currency_code: INR }] },
    { id: "dummy-2", title: "Vitamin C 500mg Tablets (60s)", handle: "vitamin-c-500mg-60", images: [{ url: "/placeholder.svg" }], variants: [{ price: 19900, currency_code: INR }] },
    { id: "dummy-3", title: "Disposable Face Masks (50 pcs)", handle: "face-masks-50", images: [{ url: "/placeholder.svg" }], variants: [{ price: 29900, currency_code: INR }] },
    { id: "dummy-4", title: "Hand Sanitizer 500ml", handle: "hand-sanitizer-500ml", images: [{ url: "/placeholder.svg" }], variants: [{ price: 17900, currency_code: INR }] },
    { id: "dummy-5", title: "BP Monitor (Upper Arm)", handle: "bp-monitor-upper-arm", images: [{ url: "/placeholder.svg" }], variants: [{ price: 199900, currency_code: INR }] },
    { id: "dummy-6", title: "Steam Inhaler", handle: "steam-inhaler", images: [{ url: "/placeholder.svg" }], variants: [{ price: 129900, currency_code: INR }] },
    { id: "dummy-7", title: "Omega-3 Fish Oil (90 softgels)", handle: "omega-3-90", images: [{ url: "/placeholder.svg" }], variants: [{ price: 89900, currency_code: INR }] },
    { id: "dummy-8", title: "Elastic Crepe Bandage 10cm", handle: "crepe-bandage-10cm", images: [{ url: "/placeholder.svg" }], variants: [{ price: 14900, currency_code: INR }] },
  ];
}
