"use client";

import MegaMenu from "./MegaMenu";

export default function CategoryBar() {
  return (
    <div className="relative z-40 bg-[#1c2c4d] text-white">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <MegaMenu />
        </div>
      </div>
    </div>
  );
}
