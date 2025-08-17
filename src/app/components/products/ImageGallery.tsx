// src/app/components/products/ImageGallery.tsx
"use client";

import Image from "next/image";
import React, { memo, useCallback, useMemo, useRef, useState } from "react";
import { Heart, Share2, Loader2, Check } from "lucide-react";
import { Toaster } from "@/components/ui/toaster";
import { useWishlist } from "@/hooks/use-wishlist";
import { useToast } from "../ui/use-toast";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { track } from "@/lib/analytics";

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

  function onSelectThumb(idx: number) {
    setActive(idx);
    // lightweight signal for image selection in the gallery
    track("select_media", {
      index: idx,
      total: imgs.length,
      item_id:
        slug ||
        (typeof window !== "undefined"
          ? window.location.pathname.split("/").filter(Boolean).pop()
          : undefined),
      media_type: "image",
    });
  }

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
                onClick={() => onSelectThumb(idx)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") onSelectThumb(idx);
                }}
                className={[
                  "relative aspect-square w-16 flex-shrink-0 overflow-hidden rounded-md border outline-offset-2 transition",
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
    <TooltipProvider delayDuration={150}>
      <div
        className="absolute right-3 top-3 flex flex-col gap-2 transform-gpu will-change-transform"
        style={{ backfaceVisibility: "hidden" }}
      >
        <WishlistButton slug={slug} />
        <ShareButton slug={slug} variantId={variantId} customerId={customerId} />
      </div>
    </TooltipProvider>
  );
});

/* ---------------------- Base circular icon button ---------------------- */

function IconCircle({
  children,
  active,
  loading,
  label,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  active?: boolean;
  loading?: boolean;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={onClick}
          disabled={disabled || loading}
          aria-label={label}
          aria-pressed={!!active}
          aria-busy={!!loading}
          className={[
            "relative grid h-10 w-10 place-items-center rounded-full transition",
            "border shadow-sm",
            active
              ? "bg-rose-600 text-white border-rose-600 hover:bg-rose-600 focus-visible:ring-rose-600"
              : "bg-white/70 text-slate-700 border-slate-200 hover:bg-white backdrop-blur supports-[backdrop-filter]:bg-white/60 focus-visible:ring-emerald-600",
            disabled || loading ? "opacity-75 cursor-not-allowed" : "",
            "focus-visible:outline-none focus-visible:ring-2",
          ].join(" ")}
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : children}
          {active && (
            <span className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-rose-300/40 animate-[ping_0.9s_ease-out_1]" />
          )}
        </button>
      </TooltipTrigger>
      <TooltipContent side="left" className="text-xs">
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

/* ---------------------- Wishlist ---------------------- */

const WishlistButton = memo(function WishlistButton({ slug }: { slug?: string }) {
  const { toast } = useToast(); // errors only
  const { ready, loading, isSaved, toggle } = useWishlist();

  const resolvedSlug =
    slug ||
    (typeof window !== "undefined"
      ? window.location.pathname.split("/").filter(Boolean).pop() ?? undefined
      : undefined);

  // Avoid white→red flash: stay neutral until ready
  const isActive = resolvedSlug ? (ready ? isSaved(resolvedSlug) : false) : false;

  const [busy, setBusy] = useState(false);
  const [justChanged, setJustChanged] = useState<"added" | "removed" | null>(null);

  const onClick = useCallback(async () => {
    if (!resolvedSlug || busy) return;
    setBusy(true);
    const wasActive = isSaved(resolvedSlug);

    try {
      await toggle(resolvedSlug);
      setJustChanged(wasActive ? "removed" : "added");
      track(wasActive ? "wishlist_remove" : "wishlist_add", {
        item_id: resolvedSlug,
        location: "gallery",
      });
      window.setTimeout(() => setJustChanged(null), 1200);
    } catch (e) {
      toast({
        title: "Wishlist error",
        description: e instanceof Error ? e.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }, [resolvedSlug, busy, isSaved, toggle, toast]);

  const label = isActive ? "Remove from wishlist" : "Add to wishlist";

  return (
    <div className="relative">
      <IconCircle
        active={isActive}
        loading={!ready || loading || busy}
        label={label}
        onClick={onClick}
      >
        {isActive ? (
          <Heart className="h-4 w-4" fill="currentColor" />
        ) : (
          <Heart className="h-4 w-4" />
        )}
      </IconCircle>

      {justChanged && (
        <div
          className="
            pointer-events-none absolute right-full top-1/2 -translate-y-1/2 mr-2
            rounded-md bg-neutral-900/90 text-white text-[11px] px-2 py-1 shadow-lg whitespace-nowrap
            transition
          "
          role="status"
          aria-live="polite"
        >
          {justChanged === "added" ? (
            <span className="inline-flex items-center gap-1">
              <Check className="h-3.5 w-3.5" /> Saved
            </span>
          ) : (
            "Removed"
          )}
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
    setTimeout(() => setCopiedInline(false), 1200);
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

      if (navigator.share) {
        await navigator.share({ title: document.title, url });
        track("share", { item_id: inferredSlug, method: "web_share" });
        toast({ title: "Shared", description: "Thanks for spreading the word!" });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        track("share", { item_id: inferredSlug, method: "copy_link" });
        showInline();
      } else {
        window.open(url, "_blank", "noopener,noreferrer");
        track("share", { item_id: inferredSlug, method: "open_link" });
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
      <IconCircle label="Share" loading={busy} onClick={onShare}>
        <Share2 className="h-4 w-4" />
      </IconCircle>

      {copiedInline && (
        <div
          className="
            pointer-events-none absolute right-full top-1/2 -translate-y-1/2 mr-2
            rounded-md bg-neutral-900/90 text-white text-[11px] px-2 py-1 shadow-lg whitespace-nowrap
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
