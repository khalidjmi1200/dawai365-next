// src/app/products/[slug]/page.tsx
import { headers } from "next/headers";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug?: string }> };

// ✅ headers() is async now
async function getBaseUrl() {
  const h = await headers();
  const proto = h.get("x-forwarded-proto") ?? "http";
  const host = h.get("x-forwarded-host") ?? h.get("host");
  return `${proto}://${host}`;
}

export default async function ProductPage({ params }: PageProps) {
  // ✅ params must be awaited
  const { slug } = await params;
  if (!slug || typeof slug !== "string") return notFound();

  // Build absolute URL for server fetch
  const base = process.env.NEXT_PUBLIC_BASE_URL || (await getBaseUrl());
  const url = new URL(`/api/products/${encodeURIComponent(slug)}`, base).toString();

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return notFound();

  const { product } = (await res.json()) as { product: any };
  if (!product) return notFound();

  console.log("PDP product:", JSON.stringify(product, null, 2));

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="rounded-xl border bg-white p-4 shadow-sm">
        <h1 className="text-2xl font-semibold">{product.title}</h1>
        {product.subtitle && <p className="text-neutral-600">{product.subtitle}</p>}
        <div className="mt-3 space-y-1 text-sm text-neutral-500">
          <div>Handle: <code>{product.handle}</code></div>
          <div>Type: <code>{product.type ?? "—"}</code></div>
          <div>Variants: <code>{product.variants?.length ?? 0}</code></div>
          <div>Options: <code>{product.options?.length ?? 0}</code></div>
        </div>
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
