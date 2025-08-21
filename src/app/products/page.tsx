// src/app/products/page.tsx
import ProductGrid, { MiniProd } from "@/components/catalog/ProductGrid";
import { fetchDefaultRegionId, fetchStoreProducts } from "@/lib/medusa";
import SortSelect from "./SortSelect";

export const dynamic = "force-dynamic";

function pickDisplayPrice(prod: any): { price: number | null; currency_code: string | null } {
  const variants: any[] = Array.isArray(prod?.variants) ? prod.variants : [];
  let best: { price: number | null; currency_code: string | null } = { price: null, currency_code: null };
  for (const v of variants) {
    const cp = v?.calculated_price;
    const p =
      typeof cp?.calculated_amount === "number"
        ? cp.calculated_amount
        : typeof cp?.original_amount === "number"
        ? cp.original_amount
        : null;
    const code = cp?.currency_code ?? null;
    if (p != null && (best.price == null || p < best.price)) {
      best = { price: p, currency_code: code };
    }
  }
  return best;
}

type PageProps = {
  searchParams?: { sort?: string };
};

export default async function ProductsPage({ searchParams }: PageProps) {
  const sort = (searchParams?.sort ?? "featured").toLowerCase();

  const region_id = await fetchDefaultRegionId();
  const prods = await fetchStoreProducts({
    limit: 48,
    // include created_at so "Newest" can work; keep pricing + basic fields
    fields:
      "*variants.calculated_price,images.url,thumbnail,handle,title,subtitle,created_at",
    ...(region_id ? { region_id } : {}),
  });

  // sort on the server component (cheap for small lists; plenty for this use-case)
  const sorted = [...prods].sort((a, b) => {
    // util to get the min (display) price we already use
    const pa = pickDisplayPrice(a).price ?? Number.MAX_SAFE_INTEGER;
    const pb = pickDisplayPrice(b).price ?? Number.MAX_SAFE_INTEGER;

    switch (sort) {
      case "price-asc":
        return pa - pb;
      case "price-desc":
        return pb - pa;
      case "newest": {
        const ad = new Date(a.created_at ?? 0).getTime();
        const bd = new Date(b.created_at ?? 0).getTime();
        return bd - ad;
      }
      // "featured" (default): keep API order
      default:
        return 0;
    }
  });

  const items: MiniProd[] = sorted.map((p: any) => {
    const { price, currency_code } = pickDisplayPrice(p);
    return {
      id: p.id,
      title: p.title,
      href: `/products/${p.handle || p.id}`,
      thumbnail: p.thumbnail || (Array.isArray(p.images) && p.images[0]?.url) || null,
      price,
      currency_code,
      subtitle: p.subtitle ?? null,
    };
  });

  return (
    <section className="container mx-auto px-4 sm:px-6 py-6">
      {/* Toolbar */}
      <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">All Products</h1>
          <p className="text-sm text-slate-600">
            {items.length} product{items.length === 1 ? "" : "s"}
          </p>
        </div>

        {/* Right controls: sort (and future: view / filter triggers) */}
        <div className="flex items-center gap-2">
          {/* You can add a Filters button/sheet here later */}
          <SortSelect initialValue={sort} />
        </div>
      </header>

      {/* Grid card container */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
        <ProductGrid items={items} loading={false} />
      </div>
    </section>
  );
}
