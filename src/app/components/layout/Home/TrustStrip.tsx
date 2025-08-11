// src/app/components/home/TrustStrip.tsx
import { ShieldCheck, Truck, Lock, Headphones } from "lucide-react";

const items = [
  { icon: Truck, text: "Fast delivery" },
  { icon: ShieldCheck, text: "Licensed pharmacy" },
  { icon: Lock, text: "Secure payments" },
  { icon: Headphones, text: "Support 9am–9pm" },
];

export default function TrustStrip() {
  return (
    <div className="bg-white">
      <div className="container mx-auto px-4 sm:px-6">
        <ul className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4">
          {items.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
              <Icon className="h-4 w-4 text-emerald-600" />
              <span className="text-sm text-slate-700">{text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
