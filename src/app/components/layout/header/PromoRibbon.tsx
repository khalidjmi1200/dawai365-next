// src/app/components/layout/header/PromoRibbon.tsx
"use client";

import Link from "next/link";
import { Megaphone, Truck, X } from "lucide-react";
import { useEffect, useState } from "react";

export default function PromoRibbon() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    setHidden(localStorage.getItem("promoDismissed") === "1");
  }, []);

  if (hidden) return null;

  return (
    <div className="bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 text-white">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="relative flex h-10 items-center justify-center">
          <div className="flex items-center gap-2 sm:gap-3 text-[12px] sm:text-sm">
            {/* moved here from TopBar */}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2 py-0.5">
              <Truck className="h-3.5 w-3.5" />
              <span className="font-medium">Free delivery over ₹100</span>
            </span>

            <span className="hidden sm:inline text-white/80">•</span>
            <Megaphone className="hidden sm:inline h-4 w-4 opacity-90" />

            <span className="font-semibold">20% off your first order</span>
            <span className="hidden sm:inline text-white/90">— use code</span>
            <span className="rounded-full bg-white/15 px-2 py-0.5 font-semibold">
              FIRST20
            </span>

            <Link
              href="/special-deals"
              className="ml-1 inline-flex items-center rounded-full border border-white/80 px-2.5 py-0.5 text-[12px] hover:bg-white hover:text-emerald-700"
            >
              Shop Now
            </Link>
          </div>

          <button
            aria-label="Dismiss promotion"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center rounded hover:bg-white/15"
            onClick={() => {
              localStorage.setItem("promoDismissed", "1");
              setHidden(true);
            }}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
