"use client";

import * as React from "react";
import { cn } from "./../../lib/utils";

type Variant = "default" | "outline" | "ghost" | "secondary" | "destructive";
type Size = "sm" | "default" | "lg" | "icon";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const styles: Record<Variant, string> = {
  default: "bg-emerald-600 text-white hover:bg-emerald-700 border-transparent",
  outline: "bg-white text-gray-900 border-gray-300 hover:bg-gray-50",
  ghost: "bg-transparent border-transparent hover:bg-gray-100",
  secondary: "bg-gray-900 text-white hover:bg-black border-transparent",
  destructive: "bg-red-600 text-white hover:bg-red-700 border-transparent",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3 rounded-lg text-sm",
  default: "h-10 px-4 rounded-xl text-sm",
  lg: "h-11 px-5 rounded-xl text-base",
  icon: "h-10 w-10 rounded-xl p-0",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:opacity-50 disabled:pointer-events-none border",
        styles[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  )
);
Button.displayName = "Button";
