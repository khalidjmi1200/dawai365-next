// src/app/products/[slug]/page.tsx
import { headers } from "next/headers";

export const dynamic = "force-dynamic";

// 👇 Next 15: params is async for dynamic routes
type PageProps = { params: Promise<{ slug: string }> };

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params; // ✅ must await

  // Build a reliable absolute base URL at runtime (works locally & in prod)
  const h = await headers();
  const proto = h.get("x-forwarded-proto") ?? "http";
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const base = `${proto}://${host}`;

  const res = await fetch(`${base}/api/products/${encodeURIComponent(slug)}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    console.error("PDP fetch failed:", res.status, slug);
    return (
      <div className="mx-auto max-w-3xl p-6">
        <h1 className="text-xl font-semibold">Product not found</h1>
        <p className="text-neutral-600 mt-2">Slug: {slug}</p>
      </div>
    );
  }

  const { product } = await res.json();
  console.log("PDP product:", product); // server log

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="rounded-xl border bg-white p-4 shadow-sm">
        <h1 className="text-2xl font-semibold">{product.title}</h1>
        <p className="text-neutral-600">{product.subtitle}</p>

        <details className="mt-4">
          <summary className="cursor-pointer text-sm font-medium">Show raw product JSON</summary>
          <pre className="mt-2 overflow-auto rounded bg-neutral-50 p-3 text-xs">
{JSON.stringify(product, null, 2)}
          </pre>
        </details>
      </div>
    </div>
  );
}
