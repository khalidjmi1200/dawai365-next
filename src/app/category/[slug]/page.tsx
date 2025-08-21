import { notFound } from "next/navigation";
import Link from "next/link";
import ProductGrid, { MiniProd } from "@/components/catalog/ProductGrid";
import {
  fetchCategoryBySlug,
  fetchChildCategories,
  fetchDefaultRegionId,
  fetchProductsByCategoryIds,
} from "@/lib/medusa";
import CategoryClient from "./CategoryClient";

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

type PageProps = { params: Promise<{ slug: string }> };

export default async function CategoryPage({ params }: PageProps) {
  const { slug: raw } = await params;
  if (!raw) return notFound();

  const slug = decodeURIComponent(raw);

  const cat = await fetchCategoryBySlug(slug);
  if (!cat?.id) return notFound();

  const children = await fetchChildCategories(cat.id);
  const categoryIds = [cat.id, ...children.map((c: any) => c.id)];

  const region_id = await fetchDefaultRegionId();
  const prods = await fetchProductsByCategoryIds(categoryIds, region_id ?? undefined, 96);

  const items: MiniProd[] = prods.map((p: any) => {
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
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-slate-600">
        <ol className="flex flex-wrap items-center gap-1">
          <li><a className="hover:underline" href="/">Home</a></li>
          <li aria-hidden>›</li>
          <li><a className="hover:underline" href="/products">Products</a></li>
          <li aria-hidden>›</li>
          <li className="font-medium text-slate-900 truncate max-w-[50ch]">{cat.name}</li>
        </ol>
      </nav>

      <div className="grid gap-6 md:grid-cols-[280px_1fr]">
        {/* Sidebar */}
        <aside className="rounded-2xl border bg-white p-4 h-fit md:sticky md:top-24 md:self-start">
          <div className="mb-3 text-xs font-bold tracking-[0.14em] text-gray-500 uppercase">
            Sub-categories
          </div>

          {children.length > 0 ? (
            <ul className="space-y-1.5">
              {children.map((sc: any) => (
                <li key={sc.id}>
                  <Link
                    className="block rounded-lg border border-slate-200 bg-white px-3 py-2 text-[14px] font-medium hover:bg-slate-50"
                    href={`/category/${encodeURIComponent(sc.handle || sc.id)}`}
                  >
                    {sc.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-sm text-slate-600">No sub-categories.</div>
          )}

          {/* Helpful links */}
          <div className="mt-5 border-t pt-4">
            <a
              className="block rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[14px] font-semibold text-emerald-900 hover:bg-emerald-100"
              href={`/category/${encodeURIComponent(cat.handle || cat.id)}`}
            >
              View all {cat.name}
            </a>
          </div>
        </aside>

        {/* Main */}
        <div className="min-w-0">
          <header className="mb-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-slate-900">{cat.name}</h1>
              <p className="text-sm text-slate-600">{items.length} product{items.length === 1 ? "" : "s"}</p>
            </div>
          </header>

          <div className="rounded-2xl border bg-white p-0 sm:p-4">
            {/* Filters + Grid handled on client for snappy UX */}
            <CategoryClient items={items} />
          </div>
        </div>
      </div>
    </section>
  );
}
