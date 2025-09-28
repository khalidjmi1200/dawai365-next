import Image from "next/image";

export default function AppInstallOrLoyalty() {
  return (
    <section className="bg-white">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="rounded-2xl border p-4 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-lg md:text-xl font-bold">Save more with our app</h2>
            <p className="text-sm text-slate-700 mt-1">Exclusive deals • Faster checkout • Order tracking</p>
          </div>
          <div className="flex items-center gap-3">
            <Image src="/app-store-badge.png" alt="Download on App Store" width={140} height={42} className="hover:opacity-80 transition-opacity" />
            <Image src="/google-play-badge.png" alt="Get it on Google Play" width={140} height={42} className="hover:opacity-80 transition-opacity" />
          </div>
        </div>
      </div>
    </section>
  );
}
