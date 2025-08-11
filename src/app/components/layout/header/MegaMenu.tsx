// src/app/components/layout/header/MegaMenu.tsx
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useCategories } from "../../../contexts/categories-context";

function Chip({ label, href }: { label: string; href: string }) {
  return (
    <Link
      href={href}
      className="shrink-0 inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-800 hover:bg-gray-50"
    >
      {label}
      <ChevronRight className="h-3.5 w-3.5 text-gray-500" />
    </Link>
  );
}

function ProductCardPlaceholder() {
  return (
    <div className="rounded-xl border border-gray-200 p-3 hover:shadow-sm transition">
      <div className="aspect-square rounded-lg bg-gradient-to-tr from-gray-200 to-gray-100" />
      <div className="mt-2 h-3 rounded bg-gray-200" />
      <div className="mt-1.5 h-3 w-2/3 rounded bg-gray-200" />
    </div>
  );
}

/** Single-line, horizontally scrollable sub-category rail with arrow controls. */
function SubcatRail({
  items,
  parentHref,
}: {
  items: { id: string; name: string; handle?: string }[];
  parentHref: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [showL, setShowL] = useState(false);
  const [showR, setShowR] = useState(false);

  const update = () => {
    const el = scroller.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setShowL(scrollLeft > 4);
    setShowR(scrollLeft + clientWidth < scrollWidth - 4);
  };

  useEffect(() => {
    update();
    const el = scroller.current;
    if (!el) return;
    el.addEventListener("scroll", update);
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, []);

  const scrollBy = (dir: number) =>
    scroller.current?.scrollBy({ left: dir * 280, behavior: "smooth" });

  return (
    <div className="relative">
      {/* soft edge masks (panel bg is white) */}
      <div className="pointer-events-none absolute left-0 top-0 h-full w-6 bg-gradient-to-r from-white to-transparent" />
      <div className="pointer-events-none absolute right-0 top-0 h-full w-6 bg-gradient-to-l from-white to-transparent" />

      {/* arrows */}
      {showL && (
        <button
          onClick={() => scrollBy(-1)}
          aria-label="Scroll left"
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 h-8 w-8 rounded-full bg-white border shadow hover:bg-gray-50"
        >
          ‹
        </button>
      )}
      {showR && (
        <button
          onClick={() => scrollBy(1)}
          aria-label="Scroll right"
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 h-8 w-8 rounded-full bg-white border shadow hover:bg-gray-50"
        >
          ›
        </button>
      )}

      {/* scroller */}
      <div
        ref={scroller}
        className="overflow-x-auto no-scrollbar scroll-smooth"
      >
        <div className="flex flex-nowrap gap-2 px-7">
          {items.map((s) => (
            <Chip key={s.id} label={s.name} href={`/category/${s.handle || s.id}`} />
          ))}
          {/* view all */}
          <Link
            href={parentHref}
            className="shrink-0 inline-flex items-center gap-2 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 text-sm hover:bg-emerald-100"
          >
            View all
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function MegaMenu() {
  const { parents } = useCategories();

  return (
    <nav className="hidden md:flex items-center gap-4">
      {parents.slice(0, 8).map((c, index) => {
        const kids = c.category_children ?? [];
        const hasKids = kids.length > 0;

        // smart align: items near the right edge will flip the panel to `right-0`
        const MenuItem: React.FC = () => {
          const panelRef = useRef<HTMLDivElement>(null);
          const [alignRight, setAlignRight] = useState(false);

          const onEnter = () => {
            const el = panelRef.current;
            if (!el) return;
            // temporarily show to measure
            el.style.visibility = "hidden";
            el.style.display = "block";
            const rect = el.getBoundingClientRect();
            el.style.display = "";
            el.style.visibility = "";
            const overflowRight = rect.left + rect.width > window.innerWidth - 16;
            setAlignRight(overflowRight);
          };

          return (
            <div className="relative group" onMouseEnter={onEnter}>
              <Link
                href={`/category/${c.handle || c.id}`}
                className="relative inline-flex items-center gap-1.5 px-2 py-2 text-[14px] text-white/90 hover:text-white"
              >
                {c.name}
                {hasKids && <ChevronDown className="h-3.5 w-3.5 opacity-80" />}
                <span
                  className="pointer-events-none absolute left-2 right-2 -bottom-1 h-0.5 rounded
                             bg-emerald-400/90 scale-x-0 group-hover:scale-x-100 origin-left transition"
                />
              </Link>

              {hasKids && (
                <div className="pointer-events-none group-hover:pointer-events-auto invisible group-hover:visible opacity-0 group-hover:opacity-100 transition duration-150 absolute top-full">
                  <div
                    ref={panelRef}
                    className={`pt-2 ${alignRight ? "right-0" : "left-0"}`}
                  >
                    <div className="w-[960px] max-w-[calc(100vw-32px)] rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl">
                      <div className="grid grid-cols-12 gap-5">
                        {/* subcategory rail - single line */}
                        <div className="col-span-12">
                          <div className="mb-2 text-[12px] font-semibold text-gray-500 tracking-wide">
                            BROWSE SUB-CATEGORIES
                          </div>
                          <SubcatRail
                            items={kids.slice(0, 24)}
                            parentHref={`/category/${c.handle || c.id}`}
                          />
                        </div>

                        {/* featured products (placeholders) */}
                        <div className="col-span-12">
                          <div className="mb-2 text-[12px] font-semibold text-gray-500 tracking-wide">
                            FEATURED PRODUCTS
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-6 gap-3">
                            {Array.from({ length: 6 }).map((_, i) => (
                              <ProductCardPlaceholder key={i} />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        };

        return <MenuItem key={c.id} />;
      })}
    </nav>
  );
}
