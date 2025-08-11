// src/app/components/layout/header/CategoryNav.tsx
"use client";

import MegaMenu from "./MegaMenu";

export default function CategoryNav() {
  return (
    <div className="relative z-50">
      <div className="bg-gradient-to-r from-[#1b2b49] to-[#15253f] text-white border-t border-white/5">
        <div className="container mx-auto px-4 sm:px-6 relative">
          {/* height kept slim + items well-spaced */}
          <div className="flex h-11 items-center">
            <MegaMenu />
          </div>
        </div>
      </div>
    </div>
  );
}
