// src/app/products/[slug]/ProductJsonLd.tsx
// Server component
type Props = { product: any };

export default function ProductJsonLd({ product }: Props) {
  if (!product) return null;

  const priceMinor = product?.variants?.[0]?.price ?? null;
  const priceCurrency = (product?.variants?.[0]?.currency_code || "INR").toUpperCase();
  const price = typeof priceMinor === "number" ? (priceMinor / 100).toFixed(2) : undefined;

  const inStock =
    !(product?.variants?.[0]?.manage_inventory && product?.variants?.[0]?.in_stock === false) ||
    product?.variants?.[0]?.allow_backorder;

  const images = (product.images || []).map((i: any) => i?.url).filter(Boolean);
  const brandName = product?.manufacturer?.name || product?.collection?.title || "Dawai365";
  const sku = product?.variants?.[0]?.sku || undefined;

  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.subtitle || product.description || undefined,
    image: images,
    sku,
    brand: { "@type": "Brand", name: brandName },
    offers: price
      ? {
          "@type": "Offer",
          priceCurrency,
          price,
          availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          url: typeof window === "undefined" ? undefined : window.location.href,
          itemCondition: "https://schema.org/NewCondition",
        }
      : undefined,
    aggregateRating: product?.rating?.value
      ? {
          "@type": "AggregateRating",
          ratingValue: product.rating.value,
          reviewCount: product.rating.count ?? 0,
        }
      : undefined,
  };

  return (
    <script
      type="application/ld+json"
      // Must stringify without functions/undefined cleanup
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
