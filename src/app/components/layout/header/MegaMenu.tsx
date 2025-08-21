// src/app/components/layout/header/MegaMenu.tsx
"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useLayoutEffect,
} from "react";
import { usePathname } from "next/navigation";
import { useCategories } from "../../../contexts/categories-context";
import { useCategoryProducts } from "@/hooks/use-category-products";

/* Left-rail pill: renders as <Link> when href is provided, else as <button> */
function RailButton({
  active,
  children,
  onHover,
  href,
  onNavigate,
}: {
  active: boolean;
  children: React.ReactNode;
  onHover: () => void;
  href?: string;
  onNavigate?: () => void;
}) {
  const baseClass = [
    "group relative w-full flex items-center gap-3 rounded-xl px-3.5 py-3 transition",
    active
      ? "bg-gradient-to-r from-emerald-50 to-white text-emerald-900 border border-emerald-200 shadow-sm"
      : "bg-white hover:bg-slate-50 text-slate-900 border border-transparent",
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2",
    "text-[16px] font-semibold",
  ].join(" ");

  const Dot = (
    <span
      className={[
        "h-2.5 w-2.5 rounded-full ring-2 ring-offset-2 transition",
        active
          ? "bg-emerald-600 ring-emerald-200"
          : "bg-slate-300 ring-slate-200 group-hover:bg-emerald-500",
      ].join(" ")}
    />
  );

  const Accent = (
    <span
      aria-hidden
      className={[
        "absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1.5 rounded-r-full transition",
        active ? "bg-emerald-500" : "bg-transparent group-hover:bg-emerald-200",
      ].join(" ")}
    />
  );

  if (href) {
    return (
      <Link
        href={href}
        onMouseEnter={onHover}
        onFocus={onHover}
        onClick={onNavigate}
        className={baseClass}
      >
        {Dot}
        <span className="truncate">{children}</span>
        {Accent}
      </Link>
    );
  }

  return (
    <button
      onMouseEnter={onHover}
      onFocus={onHover}
      className={baseClass}
      type="button"
    >
      {Dot}
      <span className="truncate">{children}</span>
      {Accent}
    </button>
  );
}

export default function MegaMenu() {
  const { parents } = useCategories();

  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const openCat = openIdx != null ? parents[openIdx] : null;
  const subs = useMemo(() => openCat?.category_children ?? [], [openCat]);
  const [activeSubId, setActiveSubId] = useState<string | null>(null);

  const closeTimer = useRef<number | null>(null);
  const cancelClose = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpenIdx(null), 180);
  };
  const closeNow = () => {
    cancelClose();
    setOpenIdx(null);
  };

  useEffect(() => {
    setActiveSubId(subs[0]?.id ?? null);
  }, [openIdx, subs]);

  // Close the panel on route change
  const pathname = usePathname();
  useEffect(() => {
    setOpenIdx(null);
  }, [pathname]);

  // ESC to close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeNow();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const activeSub = subs.find((s) => s.id === activeSubId) || null;
  const { items, loading } = useCategoryProducts(activeSub?.id ?? null, 20); // fetch enough; clamp to 2 rows

  // ----- 2-row clamp logic -----
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [cols, setCols] = useState(4);

  useLayoutEffect(() => {
    const measure = () => {
      const el = gridRef.current;
      if (!el) return;
      const width = el.clientWidth;

      // Match grid columns & gap
      const isSm = window.matchMedia("(min-width: 640px)").matches;
      const cardW = isSm ? 220 : 210;
      const gap = 16;

      const c = Math.max(1, Math.floor((width + gap) / (cardW + gap)));
      setCols(c);
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (gridRef.current) ro.observe(gridRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const maxItems = Math.max(1, cols * 2); // exactly two rows
  const visibleItems = (items ?? []).slice(0, maxItems);

  return (
    <div
      className="relative hidden md:block"
      onMouseEnter={cancelClose}
      onMouseLeave={scheduleClose}
    >
      {/* top-level tabs */}
      <nav className="flex items-center gap-8 lg:gap-10">
        {parents.slice(0, 8).map((c, i) => (
          <div
            key={c.id}
            className="relative px-2 py-3"
            onMouseEnter={() => {
              cancelClose();
              setOpenIdx(i);
            }}
            onFocus={() => {
              cancelClose();
              setOpenIdx(i);
            }}
          >
            <Link
              href={`/category/${encodeURIComponent(c.handle || c.id)}`}
              onClick={closeNow}
              className="text-[16px] font-semibold text-white/95 hover:text-white inline-flex items-center"
            >
              {c.name}
            </Link>
          </div>
        ))}
      </nav>

      {/* full-width panel */}
      {openCat && (
        <div
          className="absolute inset-x-0 top-full mt-1 z-50 rounded-2xl border border-gray-200 bg-white shadow-2xl overflow-hidden"
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
        >
          {/* 320px rail + flexible right area */}
          <div className="grid grid-cols-1 md:grid-cols-[320px_1fr]">
            {/* Left rail */}
            <aside className="border-r bg-slate-50/70 p-4">
              <div className="mb-2 px-1 text-[12px] font-bold tracking-[0.14em] text-gray-500 uppercase">
                Browse sub-categories
              </div>
              <ul className="space-y-1.5 pr-1">
                {subs.map((s) => (
                  <li key={s.id}>
                    <RailButton
                      active={s.id === activeSubId}
                      onHover={() => setActiveSubId(s.id)}
                      href={`/category/${encodeURIComponent(s.handle || s.id)}`}
                      onNavigate={closeNow}
                    >
                      {s.name}
                    </RailButton>
                  </li>
                ))}
                <li className="pt-1">
                  <Link
                    href={`/category/${encodeURIComponent(openCat.handle || openCat.id)}`}
                    onClick={closeNow}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 text-emerald-900 border border-emerald-200 px-3.5 py-2.5 text-[15px] font-semibold hover:bg-emerald-100"
                  >
                    View all {openCat.name}
                  </Link>
                </li>
              </ul>
            </aside>

            {/* Right content */}
            <section className="p-4">
              <div className="mb-3 text-base font-bold text-slate-900">
                {activeSub?.name ?? `Popular in ${openCat.name}`}
              </div>

              <div
                ref={gridRef}
                className="
                  grid gap-4 justify-start
                  [grid-template-columns:repeat(auto-fill,minmax(180px,210px))]
                  sm:[grid-template-columns:repeat(auto-fill,minmax(180px,220px))]
                  overflow-hidden
                "
              >
                {/* Real items (clamped to 2 rows) */}
                {!loading &&
                  visibleItems.length > 0 &&
                  visibleItems.map((p) => (
                    <Link
                      key={p.id}
                      href={p.href}
                      onClick={closeNow}
                      className="group rounded-xl border border-slate-200 p-3 hover:shadow-sm transition bg-white"
                    >
                      <div className="aspect-[4/3] overflow-hidden rounded-lg bg-slate-100">
                        {p.thumbnail ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={p.thumbnail}
                            alt={p.label}
                            className="h-full w-full object-cover transition-transform group-hover:scale-[1.03]"
                            loading="lazy"
                          />
                        ) : null}
                      </div>
                      <div className="mt-2 line-clamp-2 text-sm font-medium text-slate-900">
                        {p.label}
                      </div>
                      {p.price != null && (
                        <div className="mt-1 text-sm text-slate-700">
                          {new Intl.NumberFormat(undefined, {
                            style: "currency",
                            currency: p.currency_code || "INR",
                            maximumFractionDigits: 0,
                          }).format(p.price / 100)}
                        </div>
                      )}
                      <div className="mt-3 h-8 w-full rounded-lg bg-emerald-600/10 text-emerald-800 grid place-items-center text-sm font-semibold">
                        View
                      </div>
                    </Link>
                  ))}

                {/* Skeletons — exactly 2 rows while loading/empty */}
                {(loading || visibleItems.length === 0) &&
                  Array.from({ length: maxItems }).map((_, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-slate-200 p-3 bg-white"
                    >
                      <div className="aspect-[4/3] rounded-lg bg-slate-100" />
                      <div className="mt-2 h-3 w-5/6 rounded bg-slate-100" />
                      <div className="mt-2 h-3 w-1/2 rounded bg-slate-100" />
                      <div className="mt-3 h-8 w-full rounded-lg bg-slate-200" />
                    </div>
                  ))}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
