import type { Metadata } from "next";
import BrandsGrid from "@/components/BrandsGrid";

export const metadata: Metadata = { title: "Brands" };

export default function Page() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-900 mb-8">Our Brands</h1>
      <BrandsGrid />
    </div>
  );
}
