"use client";

import Image from "next/image";
import { Heart, Share2 } from "lucide-react";
import { useCallback, useState } from "react";

type Img = { url: string; alt?: string | null };

export default function ImageGallery({ images }: { images: Img[] }) {
  const [i] = useState(0);
  const src = images?.[i]?.url || "/placeholder.svg";
  const alt = images?.[i]?.alt || "Product image";

  const onWishlist = useCallback(() => {
    // TODO: wire to your wishlist API / context
    // e.g., toast("Added to wishlist")
    // console.log("wishlist clicked");
  }, []);

  const onShare = useCallback(() => {
    if (typeof window === "undefined") return;
    // best-effort web share; fallback to copy URL if you want
    navigator.share?.({ title: document.title, url: window.location.href });
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl bg-neutral-50">
      <Image
        src={src}
        alt={alt ?? "Product image"}
        fill
        className="object-contain"
        sizes="(min-width: 1024px) 50vw, 100vw"
        priority
      />

      {/* Overlay actions (top-right) */}
      <div className="absolute right-3 top-3 flex gap-2">
        <button
          onClick={onWishlist}
          className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium shadow-sm hover:bg-white"
          title="Add to wishlist"
        >
          <Heart className="h-4 w-4" />
          Wishlist
        </button>
        <button
          onClick={onShare}
          className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium shadow-sm hover:bg-white"
          title="Share"
        >
          <Share2 className="h-4 w-4" />
          Share
        </button>
      </div>
    </div>
  );
}
