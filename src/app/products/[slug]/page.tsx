// src/app/products/[slug]/page.tsx
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { fetchDefaultRegionId } from "@/lib/medusa";
import PdpClient from "./PdpClient";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug?: string }> };

async function getBaseUrl() {
  const h = await headers();
  const proto = h.get("x-forwarded-proto") ?? "http";
  const host = h.get("x-forwarded-host") ?? h.get("host");
  return `${proto}://${host}`;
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

  console.log("PDP product:", JSON.stringify(product, null, 2));

  return (
    <div className="mx-auto max-w-5xl p-6">
      <div className="grid gap-8 md:grid-cols-2">
        {/* Left: simple image for now */}
        <div className="rounded-xl border bg-white p-4">
          <div className="aspect-square w-full overflow-hidden rounded-lg bg-neutral-100">
            {/* keep it simple while we wire */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt={product.images?.[0]?.alt ?? product.title}
              src={product.images?.[0]?.url ?? product.thumbnail ?? "/placeholder.svg"}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Right: interactive block */}
        <div className="rounded-xl border bg-white p-4">
          <PdpClient product={product} />
        </div>
      </div>

      {/* Dev: raw JSON */}
      <details className="mt-6">
        <summary className="cursor-pointer text-sm font-medium">Show raw product JSON</summary>
        <pre className="mt-2 overflow-auto rounded bg-neutral-50 p-3 text-xs">
          {JSON.stringify(product, null, 2)}
        </pre>
      </details>
    </div>
  );
}
