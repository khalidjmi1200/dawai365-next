// src/app/components/home/NewsletterCta.tsx
export default function NewsletterCta() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="grid gap-4 md:grid-cols-[1fr,auto] md:items-center">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Stay in the loop</h3>
          <p className="text-sm text-slate-600">Get deals, health tips, and new arrivals.</p>
        </div>
        <form className="flex w-full md:w-[460px]" action="/api/newsletter" method="POST">
          <input
            type="email"
            name="email"
            required
            placeholder="Your email address"
            className="h-10 w-full rounded-l-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-slate-400"
          />
          <button
            type="submit"
            className="h-10 rounded-r-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Subscribe
          </button>
        </form>
      </div>
    </section>
  );
}
