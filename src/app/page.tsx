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
      {/* <section className="container mx-auto px-4 sm:px-6">
        <CategoryShortcuts />
      </section> */}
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
        <div className="prose max-w-none">
          <h2 className="text-lg md:text-xl font-bold">About our pharmacy</h2>
          <p className="text-slate-700">
            We source medicines from authorized distributors and maintain strict storage standards to ensure quality.
          </p>
          <p className="text-slate-700">
            Consult your physician before use. Read labels carefully. In case of emergency, contact local medical services.
          </p>
        </div>
      </section>
    </main>
  );
}
