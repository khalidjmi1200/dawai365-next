"use client";

import Image from "next/image";
import { useState } from "react";

type ProductPlaceholderProps = { handle: string };

export default function ProductPlaceholder({ handle }: ProductPlaceholderProps) {
  const [qty, setQty] = useState(1);
  const images = [
    "https://images.unsplash.com/photo-1587854692152-311b9f2d8b88?q=80&w=1400&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1400&auto=format&fit=crop",
  ];

  const title = "Sample Medical Product";
  const genericName = "Paracetamol";
  const form = "Tablet";
  const strength = "500 mg";
  const pack = "10 tablets";
  const price = 39.0;
  const mrp = 49.0;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <nav className="text-sm text-gray-500 mb-4">
        <span>Home</span> / <span>OTC</span> / <span>{title}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <div className="border rounded-2xl overflow-hidden">
            <Image src={images[0]} alt={title} width={800} height={800} className="object-cover" />
          </div>
          <div className="flex gap-3 mt-3">
            {images.map((src, i) => (
              <Image key={i} src={src} alt={`${title} thumbnail`} width={100} height={100} className="rounded-lg object-cover border" />
            ))}
          </div>
        </div>

        <aside className="sticky top-4 border rounded-2xl p-6 space-y-4 bg-white">
          <h1 className="text-2xl font-semibold">{title}</h1>
          <p className="text-gray-600 text-sm">
            {genericName} • {form} • {strength} • {pack}
          </p>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold">₹{price.toFixed(2)}</span>
            <span className="line-through text-gray-400">₹{mrp.toFixed(2)}</span>
            <span className="text-green-600 text-sm">Save {Math.round((1 - price / mrp) * 100)}%</span>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={() => setQty(q => Math.max(q - 1, 1))} className="px-3 py-1 border rounded">-</button>
            <span>{qty}</span>
            <button onClick={() => setQty(q => q + 1)} className="px-3 py-1 border rounded">+</button>
          </div>

          <button className="w-full bg-black text-white py-3 rounded-xl font-medium">Add to Cart</button>

          <ul className="text-sm text-gray-600 grid grid-cols-2 gap-2 pt-3 border-t">
            <li>✔ Genuine medicines</li>
            <li>✔ Secure payments</li>
            <li>✔ Fast delivery</li>
            <li>✔ Easy returns</li>
          </ul>
        </aside>
      </div>

      <section className="mt-12">
        <h2 className="text-lg font-semibold mb-2">Overview</h2>
        <p className="text-gray-700 text-sm">
          Placeholder PDP for handle: <code className="bg-neutral-100 px-1 rounded">{handle}</code>. Replace this with real Medusa data later.
        </p>
      </section>
    </div>
  );
}
