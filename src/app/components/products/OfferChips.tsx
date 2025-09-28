"use client";
import { Percent, BadgeIndianRupee, Gift } from "lucide-react";

type Offer = { icon?: React.ReactNode; label: string; hint?: string };

export default function OfferChips({ offers }: { offers: Offer[] }) {
  if (!offers?.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {offers.map((o, i) => (
        <span
          key={`${o.label}-${o.hint || i}`}
          className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800"
          title={o.hint || o.label}
        >
          {o.icon ?? <Percent className="h-3.5 w-3.5" />}
          {o.label}
        </span>
      ))}
    </div>
  );
}

// helpers to build common offers
export const defaultOffers: Offer[] = [
  { icon: <BadgeIndianRupee className="h-3.5 w-3.5" />, label: "₹50 off via UPI", hint: "Auto-applied at checkout" },
  { icon: <Percent className="h-3.5 w-3.5" />, label: "FIRST20: 20% off", hint: "On first order, up to ₹100" },
  { icon: <Gift className="h-3.5 w-3.5" />, label: "Loyalty: 5% back", hint: "Earn points on this purchase" },
];
