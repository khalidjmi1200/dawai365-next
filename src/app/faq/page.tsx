import type { Metadata } from "next";
import { FAQ_ITEMS } from "@/content/faq";

export const metadata: Metadata = { title: "FAQ" };

export default function Page() {
  return (
    <main className="container mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold mb-4">FAQ</h1>
      <div className="rounded-2xl border p-4 sm:p-6">
        <div className="divide-y">
          {FAQ_ITEMS.map((f, i) => (
            <details key={f.q} className="py-3 group" open={i === 0}>
              <summary className="cursor-pointer font-semibold list-none">
                {f.q}
              </summary>
              <div className="text-sm text-slate-700 mt-1">{f.a}</div>
            </details>
          ))}
        </div>
      </div>
    </main>
  );
}
