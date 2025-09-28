import type { Metadata } from "next";
import CategoriesGrid from "@/components/CategoriesGrid";

export const metadata: Metadata = { title: "Categories" };

export default function Page() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-900 mb-8">Shop by Category</h1>
      <CategoriesGrid />
    </div>
  );
}
