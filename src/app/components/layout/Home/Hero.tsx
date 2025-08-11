import Image from "next/image";
import Link from "next/link";

type HeroProps = {
  title?: string;
  subtitle?: string;
  ctaText?: string;
  ctaHref?: string;
  imageSrc?: string;      // optional; hero still works without it
  variant?: "large" | "compact";
};

export default function Hero({
  title = "Your trusted online pharmacy",
  subtitle = "Certified medicines, fast delivery, expert support.",
  ctaText = "Shop medicines",
  ctaHref = "/products",
  imageSrc, // e.g. "/hero/hero-pack.png" (optional)
  variant = "large",
}: HeroProps) {
  const isLarge = variant === "large";

  return (
    <section className="bg-white">
      <div className="container mx-auto px-4 sm:px-6">
        <div
          className={[
            "relative overflow-hidden rounded-2xl",
            "bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-400",
            isLarge ? "h-[360px] md:h-[440px]" : "h-[220px] md:h-[260px]",
          ].join(" ")}
        >
          {/* Decoration */}
          <div className="pointer-events-none absolute inset-0 opacity-20 [background:radial-gradient(60%_60%_at_20%_20%,white,transparent)]" />

          {/* Content grid */}
          <div className="relative z-10 grid h-full grid-cols-1 md:grid-cols-2">
            {/* Left: text + CTA */}
            <div className="flex flex-col justify-center gap-3 md:gap-4 p-6 sm:p-10">
              <h1 className={["text-white font-bold leading-tight",
                isLarge ? "text-2xl sm:text-3xl md:text-4xl" : "text-xl sm:text-2xl"].join(" ")}
              >
                {title}
              </h1>
              <p className={["text-emerald-50/95",
                isLarge ? "text-base md:text-lg" : "text-sm"].join(" ")}
              >
                {subtitle}
              </p>
              <div>
                <Link
                  href={ctaHref}
                  className="inline-flex items-center rounded-xl bg-white px-4 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
                >
                  {ctaText}
                </Link>
              </div>
            </div>

            {/* Right: image (optional) */}
            <div className="relative hidden md:block">
              {imageSrc ? (
                <Image
                  src={imageSrc}
                  alt=""
                  fill
                  priority
                  sizes="(min-width: 768px) 50vw, 0"
                  className="object-contain object-center drop-shadow-2xl"
                />
              ) : (
                // fallback shape so hero still looks polished without an image
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-48 w-48 md:h-64 md:w-64 rounded-3xl bg-white/70 backdrop-blur-sm shadow-2xl" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
