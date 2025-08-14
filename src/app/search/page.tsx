import Link from "next/link"
import { MOCK_PRODUCTS } from "./../../app/data/mock-products"

function formatINR(n: number) { return `₹${(n/100).toFixed(2)}` }

export default function SearchPage({
  searchParams,
}: { searchParams: { q?: string } }) {
  const q = (searchParams.q || "").toLowerCase()
  const results = q
    ? MOCK_PRODUCTS.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.tags?.some(t => t.toLowerCase().includes(q))
      )
    : MOCK_PRODUCTS

  return (
    <div className="container mx-auto px-4 sm:px-6 py-8">
      <h1 className="mb-4 text-2xl font-semibold">
        Search results{q ? <> for “{searchParams.q}”</> : null}
      </h1>

      {results.length === 0 ? (
        <div className="rounded-xl border p-8 text-gray-600">
          No results. Try a different term.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {results.map((p) => (
            <Link
              key={p.id}
              href={`/product/${p.handle}`}
              className="group rounded-2xl border p-3 hover:shadow-md transition"
            >
              <div className="aspect-square rounded-xl bg-gray-100 overflow-hidden">
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image} alt={p.title} className="h-full w-full object-cover" />
                ) : null}
              </div>
              <div className="mt-2 text-sm text-gray-600">{p.subtitle}</div>
              <div className="mt-1 font-semibold text-gray-900">{p.title}</div>
              <div className="mt-1 text-emerald-600 font-semibold">
                {formatINR(p.price)}{" "}
                {p.mrp ? <span className="ml-2 text-xs text-gray-400 line-through">{formatINR(p.mrp)}</span> : null}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
