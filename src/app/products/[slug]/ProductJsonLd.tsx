import React from "react";

export default function ProductJsonLd({ product }: { product: any }) {
  const v = product?.variants?.[0];
  const rating = product?.rating;
  const images = (product?.images || []).map((i: any) => i.url).slice(0, 6);

  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product?.title,
    description: product?.subtitle || product?.description,
    image: images,
    sku: v?.sku || product?.id,
    brand: product?.manufacturer?.name
      ? { "@type": "Brand", name: product.manufacturer.name }
      : undefined,
    offers:
      v?.price != null
        ? {
            "@type": "Offer",
            priceCurrency: (v?.currency_code || "INR").toUpperCase(),
            price: (v?.price / 100).toFixed(2),
            availability:
              v?.in_stock ?? true
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
            url:
              typeof window !== "undefined"
                ? window.location.href
                : undefined,
          }
        : undefined,
    aggregateRating:
      rating?.value != null
        ? {
            "@type": "AggregateRating",
            ratingValue: rating.value,
            reviewCount: rating.count ?? 0,
          }
        : undefined,
  };

  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
