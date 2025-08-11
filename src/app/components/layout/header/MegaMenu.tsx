// src/app/components/layout/header/MegaMenu.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useCategories } from "../../../contexts/categories-context";

/* ---------- small placeholder card on the right side ---------- */
function ProductCardPlaceholder() {
  return (
    <div className="rounded-xl border border-gray-200 p-3 hover:shadow-sm transition">
      <div className="aspect-square rounded-lg bg-gradient-to-tr from-gray-200 to-gray-100" />
      <div className="mt-2 h-3 rounded bg-gray-200" />
      <div className="mt-1.5 h-3 w-2/3 rounded bg-gray-200" />
    </div>
  );
}

export default function MegaMenu() {
  const { parents } = useCategories();

  return (
    <nav className="hidden md:flex items-center gap-6">
      {parents.slice(0, 8).map((cat) => (
        <MegaItem key={cat.id} cat={cat} />
      ))}
    </nav>
  );
}

/* ---------- one top-level menu item with a FIXED panel ---------- */
function MegaItem({ cat }: { cat: any }) {
  const triggerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [left, setLeft] = useState(0);
  const [top, setTop] = useState(0);
  const [width, setWidth] = useState(980); // desired width, will be clamped
  const subs = (cat.category_children ?? []) as any[];
  const [activeId, setActiveId] = useState<string | null>(subs[0]?.id ?? null);

  const activeName = subs.find((s) => s.id === activeId)?.name ?? "Featured";

  const placePanel = () => {
    const t = triggerRef.current;
    if (!t) return;
    const r = t.getBoundingClientRect();

    const desired = 980;
    const vw = window.innerWidth;
    const margin = 16; // keep away from edges
    const w = Math.min(desired, vw - margin * 2);
    let l = Math.round(r.left + window.scrollX); // start aligned with trigger
    // clamp to viewport
    l = Math.max(margin + window.scrollX, Math.min(l, window.scrollX + vw - margin - w));
    const y = Math.round(r.bottom + window.scrollY + 8);

    setWidth(w);
    setLeft(l);
    setTop(y);
  };

  useEffect(() => {
    if (!open) return;
    placePanel();
    const onResize = () => placePanel();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onResize, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onEnter = () => {
    placePanel();
    setOpen(true);
  };
  const onLeave = () => setOpen(false);

  const hasSubs = subs.length > 0;

  return (
    <div
      ref={triggerRef}
      className="relative"
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      <Link
        href={`/category/${cat.handle || cat.id}`}
        className="relative inline-flex items-center gap-1.5 px-2 py-2 text-[14px] text-white/90 hover:text-white"
      >
        {cat.name}
        {hasSubs && <ChevronDown className="h-3.5 w-3.5 opacity-80" />}
        <span
          className="pointer-events-none absolute left-2 right-2 -bottom-1 h-0.5 rounded
                     bg-emerald-400/90 scale-x-0 group-hover:scale-x-100 origin-left transition"
        />
      </Link>

      {/* FIXED panel: never overflows; auto “flips” when near right edge */}
      {hasSubs && open && (
        <div
          className="fixed z-[60] rounded-2xl border border-gray-200 bg-white shadow-2xl"
          style={{ left, top, width }}
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={onLeave}
        >
          <div className="grid grid-cols-12">
            {/* LEFT rail (vertical) */}
            <aside className="col-span-4 max-h-[420px] overflow-auto border-r p-2">
              <div className="mb-2 px-1 text-[12px] font-semibold text-gray-500 tracking-wide">
                BROWSE SUB-CATEGORIES
              </div>
              <ul className="space-y-1 pr-1">
                {subs.map((s) => {
                  const active = s.id === activeId;
                  return (
                    <li key={s.id}>
                      <button
                        onMouseEnter={() => setActiveId(s.id)}
                        className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${
                          active
                            ? "bg-emerald-50 text-emerald-900 font-medium border border-emerald-200"
                            : "hover:bg-gray-50 text-gray-800 border border-transparent"
                        }`}
                      >
                        <span className="inline-flex items-center justify-between w-full">
                          <span className="truncate">{s.name}</span>
                          <ChevronRight className="ml-2 h-3.5 w-3.5 opacity-60" />
                        </span>
                      </button>
                    </li>
                  );
                })}
                <li className="pt-1">
                  <Link
                    href={`/category/${cat.handle || cat.id}`}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-2 text-sm hover:bg-emerald-100"
                  >
                    View all {cat.name}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </li>
              </ul>
            </aside>

            {/* RIGHT grid (placeholder products for now) */}
            <section className="col-span-8 p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-semibold text-gray-800">{activeName}</h4>
                <Link
                  href={`/category/${cat.handle || cat.id}`}
                  className="text-xs text-emerald-700 hover:underline"
                >
                  Shop all
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <ProductCardPlaceholder key={i} />
                ))}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
