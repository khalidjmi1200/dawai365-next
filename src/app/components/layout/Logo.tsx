// src/app/components/layout/Logo.tsx
"use client";

import Link from "next/link";
import { useId } from "react";

type Props = {
  href?: string;
  size?: "sm" | "md" | "lg";
  onDark?: boolean;        // set true on dark/nav backgrounds
  className?: string;
  markOnly?: boolean;      // icon only (e.g., favicon spot)
};

export default function Logo({
  href = "/",
  size = "md",
  onDark = false,
  className = "",
  markOnly = false,
}: Props) {
  const id = useId(); // for gradient ids (SSR safe)
  const mark = { sm: 24, md: 28, lg: 34 }[size];
  const font = { sm: "text-[18px]", md: "text-[20px]", lg: "text-[24px]" }[size];

  const baseText = onDark ? "text-white" : "text-gray-900";
  const subText = onDark ? "text-white/85" : "text-gray-800";

  const Wordmark = (
    <span className={`inline-flex items-baseline gap-1 leading-none ${font}`}>
      <span className={`font-semibold tracking-tight ${baseText}`}>Dawai</span>
      <span
        className="
          font-extrabold tracking-tight
          bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500
          bg-clip-text text-transparent
        "
      >
        365
      </span>
    </span>
  );

  const Mark = (
    <svg
      width={mark}
      height={mark}
      viewBox="0 0 40 40"
      aria-hidden="true"
      className="flex-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.15)]"
    >
      <defs>
        <linearGradient id={`pill-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      {/* rounded pill */}
      <rect x="3" y="3" width="34" height="34" rx="10" fill={`url(#pill-${id})`} />
      {/* subtle inner highlight */}
      <rect x="3" y="3" width="34" height="34" rx="10" fill="#fff" opacity="0.06" />
      {/* medical cross */}
      <path
        d="M20 12c.6 0 1 .4 1 1v6h6c.6 0 1 .4 1 1s-.4 1-1 1h-6v6c0 .6-.4 1-1 1s-1-.4-1-1v-6h-6c-.6 0-1-.4-1-1s.4-1 1-1h6v-6c0-.6.4-1 1-1Z"
        fill="white"
      />
    </svg>
  );

  const content = markOnly ? (
    Mark
  ) : (
    <span className="inline-flex items-center gap-2">
      {Mark}
      {Wordmark}
    </span>
  );

  return (
    <Link
      href={href}
      aria-label="Dawai365 Home"
      className={`select-none whitespace-nowrap ${className}`}
    >
      {content}
      <span className="sr-only">Dawai365</span>
    </Link>
  );
}
