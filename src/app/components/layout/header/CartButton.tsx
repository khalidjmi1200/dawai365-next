// src/app/components/layout/header/CartButton.tsx
"use client";
import type { ButtonHTMLAttributes } from "react";

type Props = { count: number } & ButtonHTMLAttributes<HTMLButtonElement>;

export default function CartButton({ count, className = "", ...btnProps }: Props) {
  return (
    <button
      {...btnProps}
      className={`relative rounded-xl border bg-white p-2 hover:bg-gray-50 ${className}`}
      aria-label="Cart"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="text-gray-900">
        <path d="M6 6h15l-1.5 9h-12L6 6Z" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="9" cy="20" r="1.5" fill="currentColor" />
        <circle cx="18" cy="20" r="1.5" fill="currentColor" />
      </svg>
      <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-black px-1 text-[11px] font-semibold text-white">
        {count}
      </span>
    </button>
  );
}
