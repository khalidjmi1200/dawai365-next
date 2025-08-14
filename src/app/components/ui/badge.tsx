"use client";

import * as React from "react";
import { cn } from "./../../lib/utils";

type Variant = "default" | "secondary" | "outline" | "success" | "warning";

export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: Variant }) {
  const base =
    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold";
  const variants: Record<Variant, string> = {
    default: "bg-emerald-600 text-white border-transparent",
    secondary: "bg-gray-100 text-gray-800 border-gray-200",
    outline: "bg-transparent text-gray-900 border-gray-300",
    success: "bg-emerald-50 text-emerald-800 border-emerald-200",
    warning: "bg-yellow-50 text-yellow-800 border-yellow-200",
  };

  return <span className={cn(base, variants[variant], className)} {...props} />;
}
