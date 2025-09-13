export default function BrandsStrip() {
  const brands = ["BrandOne", "BrandTwo", "BrandThree", "BrandFour", "BrandFive", "BrandSix"];
  return (
    <section className="bg-white">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="rounded-2xl border p-4 sm:p-6">
          <h2 className="text-lg md:text-xl font-bold mb-3">Featured brands</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {brands.map((b) => (
              <div key={b} className="rounded-xl border bg-slate-50 h-16 grid place-items-center text-sm">
                {b}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
