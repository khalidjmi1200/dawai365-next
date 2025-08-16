// src/app/products/[slug]/page.tsx
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { fetchDefaultRegionId } from "@/lib/medusa";
import PdpClient from "./PdpClient";
import ImageGallery from "@/components/products/ImageGallery";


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
    <section className="container mx-auto px-4 sm:px-6 py-6">
      <Breadcrumbs title={product.title} />

      {/* IMPORTANT: allow children to shrink/scroll */}
      <div className="grid gap-6 lg:gap-8 md:grid-cols-2 items-start md:[&>*]:min-h-0">

        {/* Left: image card */}
        <div className="rounded-2xl border bg-white p-4 shadow-sm min-h-0">
          <div
            className="
      h-[46vh]           /* phones: ~half screen */
      min-h-[280px]
      sm:h-[52vh]        /* tablets */
      lg:h-[560px]       /* desktop: solid, reliable height */
      lg:max-h-[calc(100dvh-var(--sticky-top,96px)-32px)]  /* but never exceed sticky column */
    "
          >
            <ImageGallery images={product.images ?? []} />
          </div>
        </div>



        {/* Right: sticky, scrollable column (no fixed height) */}
        <aside
          className={[
            // desktop sticky like noon
            "rounded-2xl border bg-white p-4 shadow-sm",
            "flex flex-col min-h-0",              // let it shrink
            "lg:sticky lg:top-[var(--sticky-top,96px)]", // adjust as your header height
            "lg:max-h-[calc(100dvh-var(--sticky-top,96px)-24px)]", // 24px bottom gap
            "lg:overflow-y-auto",                 // makes the whole column scroll
          ].join(" ")}
        >
          <PdpClient product={product} />
        </aside>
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