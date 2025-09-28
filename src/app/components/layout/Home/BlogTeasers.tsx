"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Article = {
  id: string;
  title: string;
  excerpt: string;
  slug: string;
  category: string;
  published_at: string;
};

export default function BlogTeasers() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchArticles() {
      try {
        const res = await fetch("/api/blog");
        const data = await res.json();
        setArticles(data.articles || []);
      } catch {
        setArticles([]);
      } finally {
        setLoading(false);
      }
    }
    fetchArticles();
  }, []);

  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">Health Tips</h2>
        <Link href="/blog" className="text-sm text-emerald-700 hover:underline">View all</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="aspect-[16/9] rounded-xl bg-slate-100 mb-3" />
              <div className="h-3 w-20 bg-slate-100 rounded mb-2" />
              <div className="h-4 w-full bg-slate-100 rounded mb-2" />
              <div className="h-3 w-3/4 bg-slate-100 rounded" />
            </div>
          ))
        ) : (
          articles.map((article) => (
            <Link key={article.id} href={`/blog/${article.slug}`}>
              <article className="rounded-2xl border border-slate-200 bg-white p-4 hover:bg-slate-50 transition-colors h-full">
                <div className="aspect-[16/9] rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100 flex items-center justify-center mb-3">
                  <div className="text-2xl text-emerald-600">📚</div>
                </div>
                <div className="text-xs text-emerald-600 font-medium mb-2">{article.category}</div>
                <h3 className="font-semibold text-slate-900 line-clamp-2 mb-2">{article.title}</h3>
                <p className="text-sm text-slate-600 line-clamp-2">{article.excerpt}</p>
              </article>
            </Link>
          ))
        )}
      </div>
    </section>
  );
}
