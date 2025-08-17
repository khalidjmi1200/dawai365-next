// src/app/products/[slug]/ProductJsonLd.tsx
// Server Component — async to await `headers()`

import { headers } from "next/headers";

type Props = { product: any };

export default async function ProductJsonLd({ product }: Props) {
  if (!product) return null;

  // Build absolute origin & canonical product URL
  const h = await headers(); // ← FIX: await
  const proto = h.get("x-forwarded-proto") ?? "http";
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const origin = `${proto}://${host}`;
  const canonicalPath = `/products/${encodeURIComponent(product.handle || product.slug || "")}`;
  const productUrl = `${origin}${canonicalPath}`;

  // Images (ensure absolute URLs)
  const images: string[] = (product.images || [])
    .map((i: any) => i?.url)
    .filter(Boolean)
    .map((u: string) => (u.startsWith("http://") || u.startsWith("https://") ? u : `${origin}${u}`));

  // Brand / basics
  const brandName: string =
    product?.manufacturer?.name ||
    product?.collection?.title ||
    "Dawai365";

  const sku = product?.variants?.[0]?.sku || undefined;

  // Offers
  type Variant = {
    price?: number | null;
    currency_code?: string | null;
    manage_inventory?: boolean;
    in_stock?: boolean | null;
    allow_backorder?: boolean;
    sku?: string | null;
  };

  const priced: Variant[] = (product.variants || []).filter(
    (v: Variant) => typeof v.price === "number" && v.price != null && !!v.currency_code
  );

  const availabilityFor = (v?: Variant) => {
    const oos = !!(v?.manage_inventory && v?.in_stock === false && !v?.allow_backorder);
    return oos ? "https://schema.org/OutOfStock" : "https://schema.org/InStock";
    };

  let offers: any = undefined;

  if (priced.length === 1) {
    const v = priced[0];
    offers = {
      "@type": "Offer",
      priceCurrency: String(v.currency_code).toUpperCase(),
      price: (Number(v.price) / 100).toFixed(2),
      availability: availabilityFor(v),
      url: productUrl,
      itemCondition: "https://schema.org/NewCondition",
      sku: v.sku || undefined,
      seller: { "@type": "Organization", name: "Dawai365" },
    };
  } else if (priced.length > 1) {
    const currency = String(priced[0].currency_code).toUpperCase();
    const pricesMajor = priced.map((v) => Number(v.price) / 100);
    const low = Math.min(...pricesMajor);
    const high = Math.max(...pricesMajor);

    offers = {
      "@type": "AggregateOffer",
      priceCurrency: currency,
      lowPrice: low.toFixed(2),
      highPrice: high.toFixed(2),
      offerCount: priced.length,
      offers: priced.slice(0, 20).map((v) => ({
        "@type": "Offer",
        priceCurrency: String(v.currency_code).toUpperCase(),
        price: (Number(v.price) / 100).toFixed(2),
        availability: availabilityFor(v),
        url: productUrl,
        itemCondition: "https://schema.org/NewCondition",
        sku: v.sku || undefined,
        seller: { "@type": "Organization", name: "Dawai365" },
      })),
    };
  }

  const aggregateRating =
    product?.rating?.value
      ? {
          "@type": "AggregateRating",
          ratingValue: product.rating.value,
          reviewCount: product.rating.count ?? 0,
        }
      : undefined;

  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": productUrl,
    url: productUrl,
    name: product.title,
    description: product.subtitle || product.description || undefined,
    image: images.length ? images : undefined,
    sku,
    brand: { "@type": "Brand", name: brandName },
    category: product.type || product?.collection?.title || undefined,
    aggregateRating,
    offers,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
