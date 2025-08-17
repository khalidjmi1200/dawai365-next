// src/app/products/[slug]/BreadcrumbJsonLd.tsx
import { headers } from "next/headers";

type Props = { title: string; slug: string };

export default async function BreadcrumbJsonLd({ title, slug }: Props) {
  const h = await headers();
  const proto = h.get("x-forwarded-proto") ?? "http";
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const origin = `${proto}://${host}`;

  const items = [
    { name: "Home", url: `${origin}/` },
    { name: "Products", url: `${origin}/products` },
    { name: title, url: `${origin}/products/${encodeURIComponent(slug)}` },
  ];

  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
