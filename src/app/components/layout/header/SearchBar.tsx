// src/app/components/layout/header/SearchBar.tsx
"use client";

import { useState } from "react";
import { Search as SearchIcon } from "lucide-react";

export default function SearchBar({ size = "lg" }: { size?: "md" | "lg" }) {
  const [q, setQ] = useState("");

  const inputHeight = size === "lg" ? "h-12" : "h-10";
  const btnSize = size === "lg" ? "h-10 w-11" : "h-8 w-10";

  return (
    <form action="/search" className="relative">
      <input
        name="q"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search for products…"
        className={`${inputHeight} w-full rounded-2xl border border-gray-300 pl-4 pr-12 text-sm outline-none focus:border-gray-400`}
      />
      <button
        type="submit"
        aria-label="Search"
        className={`absolute right-1 top-1/2 -translate-y-1/2 inline-flex ${btnSize} items-center justify-center rounded-xl bg-black text-white`}
      >
        <SearchIcon className="h-4 w-4" />
      </button>
    </form>
  );
}
