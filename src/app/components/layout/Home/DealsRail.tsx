// src/app/components/home/DealsRail.tsx
"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";

export default function DealsRail({ title }: { title: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: "l" | "r") => {
    if (!ref.current) return;
    ref.current.scrollBy({ left: dir === "l" ? -360 : 360, behavior: "smooth" });
  };

  return (
    <section className="bg-white">
      <div className="container mx-auto px-4 sm:px-6 py-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <div className="hidden sm:flex gap-2">
            <button onClick={() => scroll("l")} className="rounded-lg border px-2 py-1 hover:bg-slate-50">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button onClick={() => scroll("r")} className="rounded-lg border px-2 py-1 hover:bg-slate-50">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div ref={ref} className="no-scrollbar -mx-2 flex gap-3 overflow-x-auto scroll-smooth pb-1">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="shrink-0 w-56 rounded-2xl border border-slate-200 bg-white p-3">
              <div className="aspect-[4/3] rounded-xl bg-slate-100" />
              <div className="mt-2 h-3 w-5/6 rounded bg-slate-100" />
              <div className="mt-2 h-3 w-1/2 rounded bg-slate-100" />
              <div className="mt-3 h-8 w-full rounded-lg bg-slate-200" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
