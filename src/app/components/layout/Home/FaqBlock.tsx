"use client";

import { useState } from "react";
import { FAQ_ITEMS } from "@/content/faq";

export default function FaqBlock() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="bg-white">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="rounded-2xl border p-4 sm:p-6">
          <h2 className="text-lg md:text-xl font-bold mb-3">Frequently asked questions</h2>
          <div className="divide-y">
            {FAQ_ITEMS.map((f, i) => (
              <button
                key={f.q}
                className="w-full text-left py-3 focus:outline-none"
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
              >
                <div className="font-semibold">{f.q}</div>
                {open === i && <div className="text-sm text-slate-700 mt-1">{f.a}</div>}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
