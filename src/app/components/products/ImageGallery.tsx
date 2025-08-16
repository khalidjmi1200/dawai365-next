"use client";

import Image from "next/image";
import { Heart, Share2 } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

type Img = { url: string; alt?: string | null };

export default function ImageGallery({ images }: { images: Img[] }) {
  const imgs = useMemo(() => {
    const seen = new Set<string>();
    return (images ?? []).filter((im) => {
      const u = im?.url?.trim();
      if (!u || seen.has(u)) return false;
      seen.add(u);
      return true;
    });
  }, [images]);

  const [active, setActive] = useState(0);
  const main = imgs[active] ?? { url: "/placeholder.svg", alt: "Product image" };

  const onWishlist = useCallback(() => {
    // hook up to wishlist API
  }, []);
  const onShare = useCallback(() => {
    if (typeof window === "undefined") return;
    navigator.share?.({ title: document.title, url: window.location.href });
  }, []);

  return (
    <div className="flex h-full w-full flex-col gap-3">
      {/* Main image */}
      <div className="relative flex-1 min-h-[220px] w-full overflow-hidden rounded-xl bg-neutral-50">
        <Image
          src={main.url}
          alt={main.alt ?? "Product image"}
          fill
          className="object-contain"
          sizes="(min-width:1024px) 50vw, 100vw"
          priority
        />

        {/* Vertical overlay actions (top-right) */}
        <div className="absolute right-3 top-3 flex flex-col gap-2">
          <button
            onClick={onWishlist}
            className="inline-flex items-center gap-1 rounded-full bg-rose-500 text-white px-3 py-1.5 text-xs font-medium shadow-sm hover:bg-rose-600"
            title="Add to wishlist"
            aria-label="Add to wishlist"
          >
            <Heart className="h-4 w-4" />
            Wishlist
          </button>
          <button
            onClick={onShare}
            className="inline-flex items-center gap-1 rounded-full bg-sky-500 text-white px-3 py-1.5 text-xs font-medium shadow-sm hover:bg-sky-600"
            title="Share"
            aria-label="Share"
          >
            <Share2 className="h-4 w-4" />
            Share
          </button>
        </div>
      </div>

      {/* Thumbnails */}
      {imgs.length > 1 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {imgs.map((im, idx) => {
            const selected = idx === active;
            return (
              <button
                key={im.url + idx}
                type="button"
                onClick={() => setActive(idx)}
                className={[
                  "relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-md border",
                  selected
                    ? "ring-2 ring-emerald-600 border-transparent"
                    : "border-slate-200 hover:border-slate-300",
                ].join(" ")}
                aria-label={`View image ${idx + 1}`}
              >
                <Image
                  src={im.url}
                  alt={im.alt ?? `Thumbnail ${idx + 1}`}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
