import { BadgeCheck, CreditCard, Headphones, MapPin, RotateCcw, Truck } from "lucide-react";

export default function RightRailInfo() {
  return (
    <div className="space-y-3">
      <section className="rounded-2xl border p-4">
        <div className="flex items-center justify-between">
          <div className="text-sm">
            <div className="text-gray-700 font-medium">Deliver to:</div>
            <div className="text-gray-600">India</div>
          </div>
          <button className="text-xs font-semibold rounded-lg border px-2.5 py-1 hover:bg-gray-50">
            Change
          </button>
        </div>

        <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
          Instant delivery <span className="opacity-75">in 20 mins</span>
        </div>
      </section>

      <section className="rounded-2xl border p-4">
        <div className="flex items-start gap-3">
          <CreditCard className="h-5 w-5 text-emerald-600" />
          <div className="text-sm">
            <div className="font-semibold text-gray-800">Pay in 4 interest-free</div>
            <div className="text-gray-600 text-xs">Min. order value applies</div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border p-3 text-sm text-gray-700">
        <div className="flex items-center gap-2 rounded-lg border p-2">
          <Truck className="h-4 w-4 text-gray-500" />
          Free delivery on orders over ₹500
        </div>
        <div className="mt-2 flex items-center gap-2 rounded-lg border p-2">
          <Headphones className="h-4 w-4 text-gray-500" />
          24/7 customer support
        </div>
        <div className="mt-2 flex items-center gap-2 rounded-lg border p-2">
          <RotateCcw className="h-4 w-4 text-gray-500" />
          Easy returns
        </div>
      </section>

      <section className="rounded-2xl border p-4">
        <div className="flex items-start gap-3">
          <MapPin className="h-5 w-5 text-gray-500" />
          <div className="text-sm">
            <div className="font-semibold text-gray-800">Buy in store?</div>
            <div className="text-gray-600 text-xs">Find the nearest outlet</div>
          </div>
        </div>
        <button className="mt-3 w-full rounded-xl border bg-gray-50 py-2 text-sm font-semibold hover:bg-gray-100">
          Find Store
        </button>
      </section>

      <div className="flex items-center justify-center gap-2 rounded-2xl border p-3 text-xs text-gray-700">
        <BadgeCheck className="h-4 w-4 text-gray-500" />
        Verified pharmacy • Genuine medicines
      </div>
    </div>
  );
}
