"use client";
import MegaMenu from "./MegaMenu";

export default function CategoryNav() {
  return (
    <div className="relative z-50">
      <div className="bg-[#1c2c4d] text-white">
        {/* make this wrapper relative so the mega panel can span the container */}
        <div className="container mx-auto px-4 sm:px-6 relative">
          <div className="flex items-center gap-6">
            <MegaMenu />
          </div>
        </div>
      </div>
    </div>
  );
}
