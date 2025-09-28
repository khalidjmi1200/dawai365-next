import Link from "next/link";

const articles = [
  {
    id: "1",
    title: "10 Tips for Managing Type 2 Diabetes",
    excerpt: "Simple lifestyle changes can help you control blood sugar levels and prevent complications from diabetes.",
    slug: "managing-type-2-diabetes",
    category: "Diabetes Care",
    published_at: "2024-01-15"
  },
  {
    id: "2", 
    title: "How to Prevent Cold and Flu This Season",
    excerpt: "Boost your immune system with proper hygiene, nutrition, and vaccination to stay healthy during flu season.",
    slug: "prevent-cold-flu-season",
    category: "Prevention",
    published_at: "2024-01-10"
  },
  {
    id: "3",
    title: "Safe Medication Storage at Home", 
    excerpt: "Learn proper storage techniques to maintain medicine effectiveness and keep your family safe from accidental poisoning.",
    slug: "safe-medication-storage",
    category: "Safety",
    published_at: "2024-01-05"
  }
];

export default function BlogPage() {
  return (
    <div className="container mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold mb-6">Health Tips & Articles</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <Link key={article.id} href={`/blog/${article.slug}`}>
            <article className="rounded-2xl border bg-white p-6 hover:shadow-md transition-shadow">
              <div className="text-xs text-emerald-600 font-medium mb-2">{article.category}</div>
              <h2 className="font-bold text-lg mb-2">{article.title}</h2>
              <p className="text-slate-600 text-sm mb-4">{article.excerpt}</p>
              <div className="text-xs text-slate-500">{article.published_at}</div>
            </article>
          </Link>
        ))}
      </div>
    </div>
  );
}