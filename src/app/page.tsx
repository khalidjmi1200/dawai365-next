// src/app/page.tsx
import ModernHero from "./components/layout/Home/ModernHero";
import TrustStrip from "./components/layout/Home/TrustStrip";
import CategoryShortcuts from "./components/layout/Home/CategoryShortcuts";
import DealsRail from "./components/layout/Home/DealsRail";
import ProductsGrid from "./components/layout/Home/ProductsGrid";
import ConditionGrid from "./components/layout/Home/ConditionGrid";
import BrandsStrip from "./components/layout/Home/BrandsStrip";
import BlogTeasers from "./components/layout/Home/BlogTeasers";
import NewsletterCta from "./components/layout/Home/NewsletterCta";
import PromoGrid from "./components/layout/Home/PromoGrid";
import HowItWorks from "./components/layout/Home/HowItWorks";
import FaqBlock from "./components/layout/Home/FaqBlock";
import AppInstallOrLoyalty from "./components/layout/Home/AppInstallOrLoyalty";

export const revalidate = 300; // cache-friendly

export default function Home() {
  return (
    <main className="pb-12 space-y-8 md:space-y-10">
      <ModernHero />
      {/* <PromoGrid /> */}
      <section className="container mx-auto px-4 sm:px-6">
        <CategoryShortcuts />
      </section>
      <DealsRail title="Today’s Deals" />
      <section className="container mx-auto px-4 sm:px-6 space-y-12">
        <ProductsGrid title="Best Sellers" />
        <ConditionGrid title="Shop by Condition" />
        <BrandsStrip />
        <BlogTeasers />
        <NewsletterCta />
      </section>
      <TrustStrip />

      <HowItWorks />
      <AppInstallOrLoyalty />
      <FaqBlock />
      <section className="container mx-auto px-4 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg md:text-xl font-bold mb-4">About Dawai365</h2>
          <div className="space-y-3 text-slate-700">
            <p>
              We are a licensed online pharmacy committed to providing genuine medicines with fast, reliable delivery across India.
            </p>
            <p>
              All medicines are sourced from authorized distributors and stored under strict quality standards to ensure safety and efficacy.
            </p>
            <p className="text-sm text-slate-600 border-t pt-3 mt-4">
              <strong>Disclaimer:</strong> Consult your physician before use. Read labels carefully. In case of emergency, contact local medical services immediately.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
