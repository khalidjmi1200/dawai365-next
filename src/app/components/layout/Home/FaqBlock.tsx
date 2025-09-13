"use client";

import { useState } from "react";

const faqs = [
  { q: "Do I need a prescription for all medicines?", a: "Only RX-tagged items require a valid prescription." },
  { q: "How do I upload a prescription?", a: "Go to Account → Prescriptions or use the Upload RX button on the home page." },
  { q: "What areas do you deliver to?", a: "Use the Check delivery ETA button to validate your pincode." },
  { q: "What is your return policy?", a: "See our Returns policy page for eligibility and steps." },
];

export default function FaqBlock() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="bg-white">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="rounded-2xl border p-4 sm:p-6">
          <h2 className="text-lg md:text-xl font-bold mb-3">Frequently asked questions</h2>
          <div className="divide-y">
            {faqs.map((f, i) => (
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
