import type { Metadata } from "next";
import BestSellersGrid from "@/components/BestSellersGrid";

export const metadata: Metadata = { title: "Best Sellers" };

export default function Page() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-900 mb-8">Best Sellers</h1>
      <BestSellersGrid />
    </div>
  );
}
