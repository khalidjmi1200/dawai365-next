// src/app/components/layout/header/CategoryNav.tsx
"use client";
import MegaMenu from "./MegaMenu";

export default function CategoryNav() {
  return (
    <div className="relative z-50">
      <div className="bg-foreground text-background">
        <div className="container mx-auto px-4 sm:px-6 relative">
          <div className="flex items-center gap-6">
            <MegaMenu />
          </div>
        </div>
      </div>
    </div>
  );
}
