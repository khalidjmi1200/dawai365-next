export default function BreadcrumbJsonLd({
  title,
  slug,
}: { title: string; slug: string }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${process.env.NEXT_PUBLIC_BASE_URL || ""}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Products",
        item: `${process.env.NEXT_PUBLIC_BASE_URL || ""}/products`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: title,
        item: `${process.env.NEXT_PUBLIC_BASE_URL || ""}/products/${slug}`,
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
