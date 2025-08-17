import Link from "next/link";
import { headers } from "next/headers";
import { toMajor } from "@/lib/money";

type Img = { url: string; alt?: string | null };
type Variant = { price: number | null; currency_code: string | null; mrp?: number | null };
type Item = {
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

export default async function RelatedProducts({ product }: { product: Item }) {
  const items = await getRelated(product);
  if (!items.length) return null;

  return (
    <section aria-label="Related products" className="relative">
      <h2 className="mb-3 text-base font-semibold">You may also like</h2>

      {/* Edge fades */}
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-white to-transparent rounded-l-xl" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white to-transparent rounded-r-xl" />

        {/* Horizontal scroll rail */}
        <div
          className="no-scrollbar overflow-x-auto"
          role="list"
          aria-roledescription="carousel"
          aria-label="Related products list"
          tabIndex={0}
        >
          <div
            className="flex gap-3 pb-1 snap-x snap-mandatory"
            style={{ overflowY: "hidden" }} // hard stop vertical scroll
          >
            {items.map((p) => (
              <Card key={p.id} item={p} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

async function getRelated(product: Item): Promise<Item[]> {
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

    const data = (await res.json()) as { products?: Item[] };
    let items = (data.products || []).filter((p) => p.id !== product.id);

    // Dedupe + trim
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
  return `${proto}://${host}`;
}

function Card({ item }: { item: Item }) {
  const href = `/products/${encodeURIComponent(item.handle || item.slug || item.id)}`;
  const img = item.images?.[0]?.url || item.thumbnail || "/placeholder.svg";
  const v = item.variants?.[0];
  const priceMajor = typeof v?.price === "number" ? toMajor(v.price) : null;
  const currency = (v?.currency_code || "INR").toUpperCase();

  return (
    <Link
      href={href}
      role="listitem"
      className="
        snap-start shrink-0
        w-[220px] sm:w-[240px] lg:w-[260px]
        rounded-xl border bg-white p-3 shadow-sm hover:shadow-md transition
      "
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-neutral-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={img}
          alt={item.title}
          className="h-full w-full object-contain transition"
          loading="lazy"
        />
      </div>

      <div className="mt-2 min-h-[2.5rem]">
        <div className="line-clamp-2 text-sm font-medium text-slate-900">{item.title}</div>
      </div>

      {priceMajor != null && (
        <div className="mt-1 text-[13px] font-semibold">
          {new Intl.NumberFormat(undefined, {
            style: "currency",
            currency,
          }).format(priceMajor)}
        </div>
      )}
    </Link>
  );
}

/* ---------------- Dummy fallback ---------------- */
function dummyProducts(): Item[] {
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
