// src/app/components/home/AppCta.tsx
import Image from "next/image";

export default function AppCta() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="grid items-center gap-6 sm:grid-cols-[1.2fr,0.8fr]">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Save more in the app</h3>
          <p className="mt-1 text-sm text-slate-600">
            Track orders, get exclusive app-only deals.
          </p>
          <div className="mt-3 flex items-center gap-3">
            <Image src="/app-store-badge.png" alt="App Store" width={130} height={40} />
            <Image src="/google-play-badge.png" alt="Google Play" width={130} height={40} />
          </div>
        </div>
        <div className="h-28 rounded-xl bg-slate-100" />
      </div>
    </section>
  );
}
