// src/app/components/layout/header/MegaMenu.tsx
"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useCategories } from "../../../contexts/categories-context";

/* Left-rail pill (bold) */
function RailButton({
  active,
  children,
  onHover,
}: {
  active: boolean;
  children: React.ReactNode;
  onHover: () => void;
}) {
  return (
    <button
      onMouseEnter={onHover}
      onFocus={onHover}
      className={[
        "group relative w-full flex items-center gap-3 rounded-xl px-3.5 py-3 transition",
        active
          ? "bg-gradient-to-r from-emerald-50 to-white text-emerald-900 border border-emerald-200 shadow-sm"
          : "bg-white hover:bg-slate-50 text-slate-900 border border-transparent",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2",
        "text-[16px] font-semibold", // ← bolder & bigger
      ].join(" ")}
    >
      <span
        className={[
          "h-2.5 w-2.5 rounded-full ring-2 ring-offset-2 transition",
          active
            ? "bg-emerald-600 ring-emerald-200"
            : "bg-slate-300 ring-slate-200 group-hover:bg-emerald-500",
        ].join(" ")}
      />
      <span className="truncate">{children}</span>
      <span
        aria-hidden
        className={[
          "absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1.5 rounded-r-full transition",
          active ? "bg-emerald-500" : "bg-transparent group-hover:bg-emerald-200",
        ].join(" ")}
      />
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

  useEffect(() => {
    setActiveSubId(subs[0]?.id ?? null);
  }, [openIdx, subs]);

  return (
    <div className="relative hidden md:block" onMouseEnter={cancelClose} onMouseLeave={scheduleClose}>
      {/* top-level tabs — bolder */}
      <nav className="flex items-center gap-8 lg:gap-10">
        {parents.slice(0, 8).map((c, i) => (
          <div
            key={c.id}
            className="relative px-2 py-3"
            onMouseEnter={() => { cancelClose(); setOpenIdx(i); }}
            onFocus={() => { cancelClose(); setOpenIdx(i); }}
          >
            <Link
              href={`/category/${c.handle || c.id}`}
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
                    <RailButton active={s.id === activeSubId} onHover={() => setActiveSubId(s.id)}>
                      {s.name}
                    </RailButton>
                  </li>
                ))}
                <li className="pt-1">
                  <Link
                    href={`/category/${openCat.handle || openCat.id}`}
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
                {subs.find((s) => s.id === activeSubId)?.name ?? `Popular in ${openCat.name}`}
              </div>

              <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(180px,1fr))]">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 p-3 hover:shadow-sm transition">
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
