// src/app/page.tsx
import HeroPromo from "./components/layout/Home/HeroPromo";
import TrustStrip from "./components/layout/Home/TrustStrip";
import CategoryShortcuts from "./components/layout/Home/CategoryShortcuts";
import DealsRail from "./components/layout/Home/DealsRail";
import ProductsGrid from "./components/layout/Home/ProductsGrid";
import ConditionGrid from "./components/layout/Home/ConditionGrid";
import BrandsStrip from "./components/layout/Home/BrandsStrip";
// import AppCta from "./components/layout/Home/AppCta";
import BlogTeasers from "./components/layout/Home/BlogTeasers";
import NewsletterCta from "./components/layout/Home/NewsletterCta";
import Hero from "./components/layout/Home/Hero";
import PromoGrid from "./components/layout/Home/PromoGrid";

export default function Home() {
  return (
    <main className="pb-12">
        <Hero
        variant="large"
        title="Licensed pharmacy. Genuine medicines."
        subtitle="Home delivery across India. Expert support, secure payments."
        ctaText="Shop now"
        ctaHref="/products"
        // optional hero pack image in /public/hero/…
        // imageSrc="/hero/pack.png"
      />

      {/* Small promos under the hero */}
      <PromoGrid />
      <TrustStrip />

      <section className="container mx-auto px-4 sm:px-6">
        <CategoryShortcuts />
      </section>

      <DealsRail title="Today’s Deals" />

      <section className="container mx-auto px-4 sm:px-6 space-y-12">
        <ProductsGrid title="Best Sellers" />
        <ConditionGrid title="Shop by Condition" />
        <BrandsStrip />
        {/* <AppCta /> */}
        <BlogTeasers />
        <NewsletterCta />

      </section>
    </main>
  );
}
