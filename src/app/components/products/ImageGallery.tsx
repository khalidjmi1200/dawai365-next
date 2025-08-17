// src/app/components/products/ImageGallery.tsx
"use client";

import Image from "next/image";
import { Heart, Share2 } from "lucide-react";
import React, { memo, useCallback, useMemo, useRef, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { useWishlist } from "@/hooks/use-wishlist";

type Img = { url: string; alt?: string | null };

type Props = {
  images: Img[];
  slug?: string;
  variantId?: string;
  customerId?: string;
};

export default function ImageGallery({ images, slug, variantId, customerId }: Props) {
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

  return (
    <div className="flex h-full w-full flex-col gap-3">
      <div className="relative flex-1 min-h-[220px] w-full overflow-hidden rounded-xl bg-neutral-50">
        <Image
          src={main.url}
          alt={main.alt ?? "Product image"}
          fill
          className="object-contain"
          sizes="(min-width:1024px) 560px, 100vw"
          priority
        />
        <OverlayActions slug={slug} variantId={variantId} customerId={customerId} />
      </div>

      {imgs.length > 1 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {imgs.map((im, idx) => {
            const selected = idx === active;
            return (
              <button
                key={im.url + idx}
                type="button"
                onClick={() => setActive(idx)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setActive(idx);
                }}
                className={[
                  "relative aspect-square w-16 flex-shrink-0 overflow-hidden rounded-md border outline-offset-2",
                  selected
                    ? "ring-2 ring-emerald-600 border-transparent"
                    : "border-slate-200 hover:border-slate-300",
                ].join(" ")}
                aria-label={`View image ${idx + 1}`}
                aria-current={selected}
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

/* ====================== Overlay stack ====================== */

const OverlayActions = memo(function OverlayActions({
  slug,
  variantId,
  customerId,
}: {
  slug?: string;
  variantId?: string;
  customerId?: string;
}) {
  return (
    <div
      className="absolute right-3 top-3 flex flex-col gap-2 transform-gpu will-change-transform"
      style={{ backfaceVisibility: "hidden" }}
    >
      <WishlistButton slug={slug} />
      <ShareButton slug={slug} variantId={variantId} customerId={customerId} />
    </div>
  );
});

/* ---------------------- Wishlist ---------------------- */

/* ---------------------- Wishlist (inline bubble) ---------------------- */

const WishlistButton = memo(function WishlistButton({ slug }: { slug?: string }) {
  const { toast } = useToast(); // keep for errors only
  const { ready, loading, isSaved, toggle } = useWishlist();

  // Resolve slug from URL if not passed
  const resolvedSlug =
    slug ||
    (typeof window !== "undefined"
      ? window.location.pathname.split("/").filter(Boolean).pop() ?? undefined
      : undefined);

  const active = resolvedSlug ? (ready ? isSaved(resolvedSlug) : false) : false;

  const [busy, setBusy] = useState(false);
  const [bubbleText, setBubbleText] = useState<string | null>(null);

  const showBubble = useCallback((text: string) => {
    setBubbleText(text);
    window.setTimeout(() => setBubbleText(null), 1500);
  }, []);

  const onClick = useCallback(async () => {
    if (!resolvedSlug || busy) return;
    setBusy(true);
    const wasActive = isSaved(resolvedSlug);

    try {
      await toggle(resolvedSlug);
      // Inline feedback near the button (no corner toast)
      showBubble(wasActive ? "Removed from wishlist" : "Saved to wishlist");
    } catch (e) {
      // Only errors use the global toaster
      toast({
        title: "Wishlist error",
        description: e instanceof Error ? e.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }, [resolvedSlug, busy, isSaved, toggle, toast, showBubble]);

  const disabled = !resolvedSlug || busy || loading;

  return (
    <div className="relative">
      <button
        onClick={onClick}
        disabled={disabled}
        className={[
          "inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium shadow-sm transition",
          active
            ? "bg-rose-600 text-white hover:bg-rose-700"
            : "bg-rose-500 text-white hover:bg-rose-600",
          disabled ? "opacity-80 cursor-not-allowed" : "",
        ].join(" ")}
        title={active ? "Remove from wishlist" : "Add to wishlist"}
        aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
        aria-pressed={!!active}
        aria-busy={busy}
      >
        <Heart className="h-4 w-4" {...(active ? { fill: "currentColor" } : {})} />
        <span className="whitespace-nowrap">
          {busy ? "Updating…" : active ? "Wishlisted" : "Wishlist"}
        </span>
      </button>

      {/* Inline success bubble (left of button) */}
      {bubbleText && (
        <div
          className="
            pointer-events-none
            absolute right-full top-1/2 -translate-y-1/2 mr-2
            rounded-md bg-neutral-900/90 text-white text-xs px-2 py-1 shadow-lg whitespace-nowrap
            transform-gpu
          "
          role="status"
          aria-live="polite"
        >
          {bubbleText}
        </div>
      )}
    </div>
  );
});

/* ------------------------ Share ------------------------ */

function ShareButton({
  slug,
  variantId,
  customerId,
}: {
  slug?: string;
  variantId?: string;
  customerId?: string;
}) {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [copiedInline, setCopiedInline] = useState(false);
  const lock = useRef(false);

  const showInline = useCallback(() => {
    setCopiedInline(true);
    setTimeout(() => setCopiedInline(false), 1500);
  }, []);

  const onShare = useCallback(async () => {
    if (typeof window === "undefined" || lock.current) return;
    lock.current = true;
    setBusy(true);

    try {
      const inferredSlug =
        slug || window.location.pathname.split("/").filter(Boolean).pop();
      if (!inferredSlug) throw new Error("Missing product slug");

      const res = await fetch("/api/share", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug: inferredSlug, variantId, customerId }),
      });
      if (!res.ok) throw new Error(`Share API ${res.status}`);
      const { url } = (await res.json()) as { url?: string };
      if (!url) throw new Error("No share URL returned");

      try {
        if (navigator.share) {
          await navigator.share({ title: document.title, url });
          toast({ title: "Shared", description: "Thanks for spreading the word!" });
          return;
        }
        throw new Error("Web Share not available");
      } catch {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(url);
          showInline();
          return;
        }
        window.open(url, "_blank", "noopener,noreferrer");
        toast({ title: "Opened share link", description: "A new tab was opened with your link." });
      }
    } catch (e) {
      toast({
        title: "Couldn’t create share link",
        description: e instanceof Error ? e.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
      setTimeout(() => (lock.current = false), 400);
    }
  }, [slug, variantId, customerId, toast, showInline]);

  return (
    <div className="relative">
      <button
        onClick={onShare}
        disabled={busy}
        className={[
          "inline-flex items-center gap-1 rounded-full text-white px-3 py-1.5 text-xs font-medium shadow-sm",
          busy ? "bg-sky-300 cursor-not-allowed" : "bg-sky-500 hover:bg-sky-600",
        ].join(" ")}
        title={busy ? "Creating link..." : "Share"}
        aria-label="Share"
        aria-busy={busy}
      >
        <Share2 className="h-4 w-4" />
        <span className="inline-block w-[76px] text-left">
          {busy ? "Generating…" : "Share"}
        </span>
      </button>

      {copiedInline && (
        <div
          className="
            pointer-events-none
            absolute right-full top-1/2 -translate-y-1/2 mr-2
            rounded-md bg-neutral-900/90 text-white text-xs px-2 py-1 shadow-lg whitespace-nowrap
            transform-gpu
          "
          role="status"
          aria-live="polite"
        >
          Link copied
        </div>
      )}
    </div>
  );
}
