import { ShieldCheck, BadgeCheck, Truck, Lock } from "lucide-react";

const items = [
  { icon: BadgeCheck, label: "Licensed pharmacy" },
  { icon: ShieldCheck, label: "Genuine medicines" },
  { icon: Lock, label: "Secure checkout" },
  { icon: Truck, label: "Fast delivery" },
];

export default function TrustStrip() {
  return (
    <section className="bg-white">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 rounded-2xl border bg-white p-3 sm:p-4">
          {items.map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl border bg-slate-50">
                <Icon className="h-4 w-4" />
              </span>
              <span className="text-sm font-semibold text-slate-800">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
