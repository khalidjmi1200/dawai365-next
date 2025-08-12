"use client";

import { useState } from "react";
import MegaMenu from "./MegaMenu";
import { useCategories } from "../../../contexts/categories-context";
import Link from "next/link";

export default function CategoryBar() {
  return (
    <div className="relative z-40 bg-[#1c2c4d] text-white">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-6 py-2">
          {/* Desktop mega menu */}
          <div className="hidden md:block w-full">
            <MegaMenu />
          </div>

          {/* Mobile: simple “Browse” button that opens drawer */}
          <div className="md:hidden w-full">
            <MobileBrowse />
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileBrowse() {
  const [open, setOpen] = useState(false);
  const { parents } = useCategories();

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="w-full rounded-xl bg-white/10 hover:bg-white/15 px-3 py-2 text-sm font-medium"
      >
        Browse categories
      </button>

      {open && (
        <div className="fixed inset-0 z-[60]">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 top-16 rounded-t-2xl bg-white text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <div className="font-semibold">Categories</div>
              <button className="rounded-lg border px-3 py-1.5 text-sm" onClick={() => setOpen(false)}>Close</button>
            </div>
            <div className="p-3 space-y-2 overflow-auto max-h-[calc(100%-56px)]">
              {parents.map((c) => (
                <div key={c.id} className="rounded-lg border px-3 py-2">
                  <Link href={`/category/${c.handle || c.id}`} onClick={() => setOpen(false)} className="font-medium">
                    {c.name}
                  </Link>
                  {c.category_children?.length ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {c.category_children.map((s: any) => (
                        <Link
                          key={s.id}
                          href={`/category/${s.handle || s.id}`}
                          onClick={() => setOpen(false)}
                          className="rounded-full bg-slate-100 px-2.5 py-1 text-xs hover:bg-slate-200"
                        >
                          {s.name}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
