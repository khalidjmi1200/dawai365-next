"use client";

import Link from "next/link";
import { MapPin, Upload, ShoppingBag } from "lucide-react";

export default function ModernHero() {
  return (
    <section className="bg-white">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-400">
          <div className="pointer-events-none absolute inset-0 opacity-30 [background:radial-gradient(60%_60%_at_20%_20%,white,transparent)]" />
          <div className="relative z-10 grid h-[320px] md:h-[420px] grid-cols-1 md:grid-cols-2">
            <div className="flex flex-col justify-center gap-4 p-6 sm:p-10">
              <h1 className="text-white font-bold leading-tight text-2xl sm:text-3xl md:text-4xl">
                Licensed pharmacy. Genuine medicines.
              </h1>
              <p className="text-emerald-50/95 text-base md:text-lg">
                Home delivery across India. Expert support, secure payments.
              </p>

              <div className="flex flex-wrap gap-2">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-xl bg-black/90 px-4 py-2 text-sm font-semibold text-white hover:bg-black"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Shop medicines
                </Link>
                <Link
                  href="/account/prescriptions"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/90 px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-white"
                >
                  <Upload className="h-4 w-4" />
                  Upload prescription
                </Link>
                <Link
                  href="/pincode"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/90 px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-white"
                >
                  <MapPin className="h-4 w-4" />
                  Check delivery ETA
                </Link>
              </div>
            </div>

            {/* Decorative panel (safe for CLS) */}
            {/* <div className="relative hidden md:block">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-64 w-64 rounded-3xl bg-white/70 backdrop-blur-sm shadow-2xl" />
              </div>
            </div> */}
          </div>
        </div>
      </div>
    </section>
  );
}
