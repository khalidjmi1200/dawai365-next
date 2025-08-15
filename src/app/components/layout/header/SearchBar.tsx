"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search as SearchIcon } from "lucide-react";
import { useCategories } from "./../../../../app/contexts/categories-context";
import { MOCK_PRODUCTS } from "./../../../../app/data/mock-products";

export default function SearchBar({ size = "lg" }: { size?: "md" | "lg" }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0); // keyboard highlight
  const wrapRef = useRef<HTMLDivElement>(null);
  const { parents } = useCategories();

  const inputHeight = size === "lg" ? "h-12" : "h-10";
  const btnSize = size === "lg" ? "h-10 w-11" : "h-8 w-10";

  // suggestions (very light for now; swaps to API later)
  const catSuggestions = useMemo(() => {
    if (!q) return [];
    const ql = q.toLowerCase();
    const cats: { label: string; href: string }[] = [];
    parents.forEach((p) => {
      if (p.name.toLowerCase().includes(ql)) {
        cats.push({ label: p.name, href: `/category/${p.handle || p.id}` });
      }
      (p.category_children || []).forEach((c) => {
        if (c.name.toLowerCase().includes(ql)) {
          cats.push({
            label: `${p.name} → ${c.name}`,
            href: `/category/${p.handle || p.id}/${c.handle || c.id}`,
          });
        }
      });
    });
    return cats.slice(0, 5);
  }, [q, parents]);

  const productSuggestions = useMemo(() => {
    if (!q) return [];
    const ql = q.toLowerCase();
    return MOCK_PRODUCTS.filter(
      (p) =>
        p.title.toLowerCase().includes(ql) ||
        p.tags?.some((t) => t.toLowerCase().includes(ql))
    ).slice(0, 5);
  }, [q]);

  const items = [
    ...catSuggestions.map((c) => ({ kind: "cat" as const, ...c })),
    ...productSuggestions.map((p) => ({
      kind: "prod" as const,
      label: p.title,
      href: `/products/${p.handle}`,
    })),
  ];

  // click-outside to close
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <div className="relative" ref={wrapRef}>
      <form action="/search" className="relative" onSubmit={() => setOpen(false)}>
        <input
          name="q"
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setIdx(0); }}
          onFocus={() => q && setOpen(true)}
          placeholder="Search medicines, categories, brands…"
          className={`${inputHeight} w-full rounded-2xl border border-gray-300 pl-4 pr-12 text-sm outline-none focus:border-gray-400`}
          onKeyDown={(e) => {
            if (!open || items.length === 0) return;
            if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(i + 1, items.length - 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
            if (e.key === "Enter" && items[idx]) {
              e.preventDefault();
              window.location.href = items[idx].href;
            }
          }}
        />
        <button
          type="submit"
          aria-label="Search"
          className={`absolute right-1 top-1/2 -translate-y-1/2 inline-flex ${btnSize} items-center justify-center rounded-xl bg-black text-white`}
        >
          <SearchIcon className="h-4 w-4" />
        </button>
      </form>

      {/* suggestions */}
      {open && items.length > 0 && (
        <div className="absolute z-50 mt-2 w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl">
          <div className="max-h-80 overflow-auto py-1">
            {items.map((it, i) => (
              <Link
                key={`${it.kind}-${i}-${it.href}`}
                href={it.href}
                className={[
                  "flex items-center gap-2 px-3 py-2 text-sm",
                  i === idx ? "bg-emerald-50" : "hover:bg-gray-50",
                ].join(" ")}
                onClick={() => setOpen(false)}
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-gray-100 text-[11px] font-semibold text-gray-600">
                  {it.kind === "cat" ? "CAT" : "P"}
                </span>
                <span className="truncate">{it.label}</span>
              </Link>
            ))}
          </div>
          <div className="border-t bg-gray-50 px-3 py-2 text-xs text-gray-600">
            Press <kbd className="rounded border px-1">↵</kbd> to search all for “{q}”
          </div>
        </div>
      )}
    </div>
  );
}
