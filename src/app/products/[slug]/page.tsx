import { notFound } from "next/navigation";
import PdpClient from "./PdpClient";
import { getDefaultRegionId } from "@/lib/region";
import { fetchProductBySlug } from "@/lib/product-service";

import ImageGallery from "@/components/products/ImageGallery";
import ProductDetailsSection from "@/components/products/ProductDetailsSection";
import ReviewsSection from "@/components/products/ReviewsSection";
import ProductJsonLd from "./ProductJsonLd";
import BreadcrumbJsonLd from "./BreadcrumbJsonLd";
import RelatedProductsLazy from "@/components/products/RelatedProductsLazy";
import RecentlyViewed from "@/components/products/RecentlyViewed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const dynamicParams = true;

type PageProps = { params: Promise<{ slug: string }> };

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

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  if (!slug) return notFound();

  const regionId = await getDefaultRegionId().catch(() => null);

  // Fetch (prefer region for pricing)
  let product = await fetchProductBySlug(slug, regionId);
  if (!product) product = await fetchProductBySlug(slug, null);
  if (!product) return notFound();

  // Derive specs purely from product data (no hard-coded text)
  const packSize = (product.options?.find((o: any) => o.title === "Pack Size")?.values || []).join(" / ") || undefined;
  const strength = Array.isArray(product.composition)
    ? product.composition.map((c: any) => c?.strength).filter(Boolean).join(" / ") || undefined
    : undefined;

  const specs: Record<string, string | number | null | undefined> = {
    "Product Name": product.title,
    Type: product.type ?? undefined,
    Strength: strength,
    "Pack Size": packSize,
    SKU: product.variants?.[0]?.sku ?? undefined,
    Origin: product.origin_country?.toUpperCase() ?? undefined,
    "RX Required": product.rx_required === true ? "Yes" : product.rx_required === false ? "No" : undefined,
  };

  // Remove empty keys
  Object.keys(specs).forEach((k) => (specs[k] == null || specs[k] === "") && delete specs[k]);

  return (
    <section className="container mx-auto px-4 sm:px-6 py-6" style={{ ["--sticky-top" as any]: "96px" }}>
      <Breadcrumbs title={product.title} />
      <ProductJsonLd product={product} />
      <BreadcrumbJsonLd title={product.title} slug={product.handle || slug} />

      <div className="grid gap-6 lg:gap-8 md:grid-cols-2 items-start md:[&>*]:min-h-0">
        <div className="rounded-2xl border bg-white p-4 shadow-sm min-h-0">
          <div className="h-[46vh] min-h-[280px] sm:h-[52vh] lg:h-[560px] lg:max-h-[calc(100dvh-var(--sticky-top,96px)-32px)]">
            <ImageGallery images={product.images} slug={product.handle || slug} />
          </div>
        </div>

        <aside className="rounded-2xl border bg-white p-4 shadow-sm flex flex-col min-h-0 lg:sticky lg:top-[var(--sticky-top,96px)] lg:max-h-[calc(100dvh-var(--sticky-top,96px)-24px)] lg:overflow-y-auto">
          <PdpClient product={product} />
        </aside>
      </div>

      <div className="mt-6 h-px bg-slate-200/70 rounded-full" />

      <div className="mt-8 md:mt-10 lg:mt-12">
        <ProductDetailsSection
          className="scroll-mt-24"
          description={product.description}
          highlights={product.highlights}
          benefits={product.benefits}             // alias of highlights from service
          suitableFor={product.suitableFor}
          directions={product.directions}
          composition={product.composition}
          warnings={product.warnings}
          sideEffects={product.sideEffects}
          interactions={product.interactions}
          storage={product.storage}
          specs={Object.keys(specs).length ? specs : undefined}
          // Optionally wire these if you persist them in extras
          leafletUrl={product.leaflet_url}
          manufacturer={product.manufacturer}
          disclaimer={null}
        />
      </div>

      <div className="mt-8">
        <ReviewsSection rating={product.rating} />
      </div>

      <div className="mt-8 md:mt-10">
        <RelatedProductsLazy product={{ id: product.id, collection: product.collection, tags: product.tags }} />
      </div>

      <div className="mt-8 md:mt-10">
        <RecentlyViewed excludeId={product.id} />
      </div>

      <details className="mt-6">
        <summary className="cursor-pointer text-sm font-medium">Show raw product JSON</summary>
        <pre className="mt-2 overflow-auto rounded bg-neutral-50 p-3 text-xs">
          {JSON.stringify(product, null, 2)}
        </pre>
      </details>
    </section>
  );
}
