// components/ui/lucide-icon.tsx
import * as React from "react";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

const sizeMap = { xs: "h-4 w-4", sm: "h-5 w-5", md: "h-6 w-6", lg: "h-7 w-7" };

export function LIcon({
  icon: Icon,
  size = "sm",
//   stroke = 2.25,               // a hair thicker than default 2
  className,
  ...rest
}: {
  icon: LucideIcon;
  size?: keyof typeof sizeMap;
  stroke?: number;
} & React.SVGProps<SVGSVGElement>) {
  return (
    <Icon
      {...rest}
      className={cn(sizeMap[size], className)}
    //   strokeWidth={stroke}
      vectorEffect="non-scaling-stroke"
      shapeRendering="geometricPrecision"
      aria-hidden="true"
    />
  );
}

export function IconChip({
  children,
  tone = "primary",
  size = "sm",
  className,
}: {
  children: React.ReactNode;
  tone?: "primary" | "neutral" | "success" | "warning";
  size?: keyof typeof sizeMap;
  className?: string;
}) {
  const toneClass =
    tone === "primary"
      ? "bg-primary/10 text-primary"
      : tone === "success"
      ? "bg-emerald-100 text-emerald-700"
      : tone === "warning"
      ? "bg-amber-100 text-amber-700"
      : "bg-muted text-foreground/70";

  const box =
    size === "xs" ? "h-6 w-6" : size === "sm" ? "h-8 w-8" : size === "md" ? "h-9 w-9" : "h-10 w-10";

  return (
    <div className={cn("grid place-items-center rounded-full", toneClass, box, className)}>
      {children}
    </div>
  );
}
