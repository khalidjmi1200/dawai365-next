import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { fetchDefaultRegionId } from "@/lib/medusa";
import PdpClient from "./PdpClient";
import ImageGallery from "@/components/products/ImageGallery";
import ProductDetailsSection from "@/components/products/ProductDetailsSection";
import ReviewsSection from "@/components/products/ReviewsSection";
import ProductJsonLd from "./ProductJsonLd";
import BreadcrumbJsonLd from "./BreadcrumbJsonLd";
import RelatedProducts from "@/components/products/RelatedProducts";
import RecentlyViewed from "@/components/products/RecentlyViewed";
import RelatedProductsLazy from "@/components/products/RelatedProductsLazy";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug?: string }> };

function RelatedSkeleton() {
  return (
    <section className="mt-10">
      <div className="mb-3 h-5 w-40 rounded bg-slate-200/60" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="rounded-xl border bg-white p-3 shadow-sm">
            <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-neutral-100" />
            <div className="mt-2 space-y-1">
              <div className="h-4 w-3/4 rounded bg-slate-200/60" />
              <div className="h-3 w-1/2 rounded bg-slate-200/60" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

async function getBaseUrl() {
  const h = await headers();
  const proto = h.get("x-forwarded-proto") ?? "http";
  const host = h.get("x-forwarded-host") ?? h.get("host");
  return `${proto}://${host}`;
}

export async function generateMetadata({ params }: { params: Promise<{ slug?: string }> }) {
  const { slug } = await params;
  if (!slug) return {};

  async function _getBaseUrl() {
    const h = await headers();
    const proto = h.get("x-forwarded-proto") ?? "http";
    const host = h.get("x-forwarded-host") ?? h.get("host");
    return `${proto}://${host}`;
  }

  const base = process.env.NEXT_PUBLIC_BASE_URL || (await _getBaseUrl());
  const url = new URL(`/api/products/${encodeURIComponent(slug)}`, base);
  const res = await fetch(url.toString(), { cache: "no-store" });
  if (!res.ok) return {};

  const { product } = (await res.json()) as { product: any };
  if (!product) return {};

  const handleOrSlug = product.handle || product.slug || slug;
  const title = `${product.title} | Dawai365`;
  const description: string =
    product.subtitle?.slice(0, 180) ||
    (product.description || "").replace(/\s+/g, " ").slice(0, 180) ||
    "Buy online from Dawai365.";

  const baseAbs = base.replace(/\/$/, "");
  const canonicalAbs = `${baseAbs}/products/${encodeURIComponent(handleOrSlug)}`;
  const imagesAbs = (product.images || [])
    .map((i: any) => (i?.url ? new URL(i.url, baseAbs).toString() : null))
    .filter(Boolean) as string[];

  return {
    title,
    description,
    alternates: { canonical: canonicalAbs },
    openGraph: {
      type: "website",
      url: canonicalAbs,
      title,
      description,
      images: imagesAbs.length
        ? imagesAbs.map((u) => ({ url: u, width: 1200, height: 630, alt: product.title }))
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: imagesAbs.length ? imagesAbs[0] : undefined,
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  if (!slug || typeof slug !== "string") return notFound();

  const region_id = await fetchDefaultRegionId();

  const base = process.env.NEXT_PUBLIC_BASE_URL || (await getBaseUrl());
  const url = new URL(`/api/products/${encodeURIComponent(slug)}`, base);
  if (region_id) url.searchParams.set("region_id", region_id);

  const res = await fetch(url.toString(), { cache: "no-store" });
  if (!res.ok) return notFound();
  const { product } = (await res.json()) as { product: any };
  if (!product) return notFound();

  function Breadcrumbs({ title }: { title: string }) {
    return (
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-slate-600">
        <ol className="flex flex-wrap items-center gap-1">
          <li><a className="hover:underline" href="/">Home</a></li>
          <li aria-hidden>›</li>
          <li><a className="hover:underline" href="/products">Products</a></li>
          <li aria-hidden>›</li>
          <li className="font-medium text-slate-900 truncate max-w-[50ch]">{title}</li>
        </ol>
      </nav>
    );
  }

  return (
    <section
      className="container mx-auto px-4 sm:px-6 py-6"
      style={{ ["--sticky-top" as any]: "96px" }}
    >
      <Breadcrumbs title={product.title} />

      {/* SEO JSON-LD */}
      <ProductJsonLd product={product} />
      <BreadcrumbJsonLd title={product.title} slug={product.handle || product.slug} />

      {/* 2-column PDP grid */}
      <div className="grid gap-6 lg:gap-8 md:grid-cols-2 items-start md:[&>*]:min-h-0">
        {/* Left: gallery card */}
        <div className="rounded-2xl border bg-white p-4 shadow-sm min-h-0">
          <div
            className="
              h-[46vh] min-h-[280px]
              sm:h-[52vh]
              lg:h-[560px]
              lg:max-h-[calc(100dvh-var(--sticky-top,96px)-32px)]
            "
          >
            <ImageGallery
              images={product.images}
              slug={product.handle || product.slug}
            />
          </div>
        </div>

        {/* Right: sticky buy column */}
        <aside
          className={[
            "rounded-2xl border bg-white p-4 shadow-sm",
            "flex flex-col min-h-0",
            "lg:sticky lg:top-[var(--sticky-top,96px)]",
            "lg:max-h-[calc(100dvh-var(--sticky-top,96px)-24px)]",
            "lg:overflow-y-auto",
          ].join(" ")}
        >
          <PdpClient product={product} />
        </aside>
      </div>

      {/* soft divider for visual separation */}
      <div className="mt-6 h-px bg-slate-200/70 rounded-full" />

      {/* Full-width details BELOW the grid */}
      <div className="mt-8 md:mt-10 lg:mt-12">
        <ProductDetailsSection
          className="scroll-mt-24"
          description={product.description}
          highlights={
            product.highlights?.length
              ? product.highlights
              : [
                "Fast relief for fever and mild-to-moderate pain",
                "Gentle on stomach when used as directed",
                "Standard strength 500 mg tablets",
                "Trusted OTC analgesic; licensed pharmacy",
              ]
          }
          benefits={[
            "Reduces fever and relieves headache, toothache, and muscle aches",
            "Non-drowsy when used as directed",
            "Suitable for most adults and older children",
          ]}
          suitableFor={[
            "Fever and mild-to-moderate pain",
            "Adults and children as directed by a physician",
            "Those who cannot take NSAIDs (as advised by a doctor)",
          ]}
          directions={
            product.directions ??
            "Use exactly as directed on the label or by your doctor. Do not exceed the recommended dose."
          }
          composition={
            product.composition?.length
              ? product.composition
              : [{ api: "Paracetamol (Acetaminophen)", strength: "500 mg" }]
          }
          warnings={
            product.warnings?.length
              ? product.warnings
              : [
                "Do not exceed 4,000 mg of paracetamol in 24 hours across all sources.",
                "Consult a doctor if you have liver disease or drink alcohol regularly.",
                "Keep out of reach of children.",
              ]
          }
          sideEffects={
            product.side_effects?.length
              ? product.side_effects
              : [
                "Rare: skin rash or allergic reaction. Stop use and seek medical advice if reactions occur.",
              ]
          }
          interactions={
            product.interactions?.length
              ? product.interactions
              : [
                "Talk to your doctor if you take blood thinners (e.g., warfarin) or other paracetamol-containing medicines.",
              ]
          }
          storage={
            product.storage ??
            "Store below 25°C in a dry place. Keep the blister in the outer carton to protect from light."
          }
          specs={{
            "Product Name": product.title,
            Type: product.type ?? "Tablet",
            Strength: "500 mg",
            "Pack Size":
              (
                product.options?.find((o: any) => o.title === "Pack Size")
                  ?.values || []
              ).join(" / "),
            SKU: product.variants?.[0]?.sku,
            Origin: product.origin_country?.toUpperCase(),
            "RX Required": product.rx_required === true ? "Yes" : "No",
          }}
          disclaimer={null}
        />
      </div>

      {/* Reviews anchor (for the rating link) */}
      <div className="mt-8">
        <ReviewsSection rating={product.rating} />
      </div>

      {/* Related rail (horizontal scroll) */}
      {/* <div className="mt-8 md:mt-10">
        <Suspense fallback={<RelatedSkeleton />}>
          <RelatedProducts product={product} />
        </Suspense>
      </div> */}

      <div className="mt-8 md:mt-10">
        <RelatedProductsLazy product={{ id: product.id, collection: product.collection, tags: product.tags }} />
      </div>


      <div className="mt-8 md:mt-10">
        <RecentlyViewed excludeId={product.id} />
      </div>

      {/* Dev JSON (optional) */}
      <details className="mt-6">
        <summary className="cursor-pointer text-sm font-medium">Show raw product JSON</summary>
        <pre className="mt-2 overflow-auto rounded bg-neutral-50 p-3 text-xs">
          {JSON.stringify(product, null, 2)}
        </pre>
      </details>
    </section>
  );
}
