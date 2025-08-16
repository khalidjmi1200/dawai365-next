"use client";
import Image from "next/image";
import { useState } from "react";

export default function ImageGallery({ images }: { images: { url: string; alt?: string|null }[] }) {
  const list = images?.length ? images : [{ url: "/placeholder.svg", alt: "Image" }];
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);

  return (
    <div className="h-full flex flex-col">
      <button
        className="relative flex-1 rounded-xl bg-neutral-50 overflow-hidden"
        onClick={() => setZoom(true)}
        aria-label="Open image"
      >
        <Image
          src={list[active].url}
          alt={list[active].alt ?? "Product image"}
          fill
          sizes="(min-width:1024px) 50vw, 100vw"
          className="object-contain"
          priority
        />
      </button>

      {list.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {list.map((img, i) => (
            <button
              key={img.url}
              onClick={() => setActive(i)}
              className={`relative aspect-square rounded-lg overflow-hidden border ${i===active ? "border-emerald-500" : "border-slate-200"}`}
              aria-label={`Image ${i+1}`}
            >
              <Image src={img.url} alt="" fill className="object-cover" />
            </button>
          ))}
        </div>
      )}

      {zoom && (
        <div role="dialog" aria-modal className="fixed inset-0 z-50 bg-black/80 grid place-items-center p-4" onClick={()=>setZoom(false)}>
          <div className="relative w-full max-w-5xl aspect-video">
            <Image src={list[active].url} alt="" fill className="object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}
