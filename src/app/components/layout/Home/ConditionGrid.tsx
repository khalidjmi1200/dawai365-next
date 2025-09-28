"use client";

import Link from "next/link";
import { useCategories } from "@/contexts/categories-context";

const conditionKeywords = [
  "cold", "flu", "fever", "cough", "pain", "diabetes", "allergy", "skin", "heart", "stomach"
];

export default function ConditionGrid({ title }: { title: string }) {
  const { all } = useCategories();
  
  const conditionCategories = all
    .filter(cat => 
      conditionKeywords.some(keyword => 
        cat.name.toLowerCase().includes(keyword)
      )
    )
    .slice(0, 6);

  return (
    <section>
      <h2 className="mb-3 text-lg font-bold text-slate-900">{title}</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {conditionCategories.map((category) => (
          <Link
            key={category.id}
            href={`/category/${category.handle || category.id}`}
            className="rounded-xl border border-slate-200 bg-white p-4 hover:bg-slate-50 transition-colors"
          >
            <div className="h-20 rounded-lg bg-gradient-to-br from-emerald-50 to-emerald-100 flex items-center justify-center">
              <div className="text-2xl text-emerald-600">💊</div>
            </div>
            <div className="mt-3 text-sm font-semibold text-slate-900">{category.name}</div>
            <div className="text-xs text-slate-500">Explore products</div>
          </Link>
        ))}
      </div>
    </section>
  );
}
