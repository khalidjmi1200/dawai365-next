"use client";

import { useState } from "react";
import { ChevronDown, X } from "lucide-react";
import MobileCategoryDropdown from "./MobileCategoryDropdown";
import MegaMenu from "./MegaMenu";

export default function CategoryBar() {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative z-40 bg-[#1c2c4d] text-white">
      <div className="container mx-auto px-4 sm:px-6 relative">
        <div className="flex items-center gap-3 py-1.5">
          {/* mobile trigger (toggles open/close) */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="md:hidden inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-sm hover:bg-white/10"
            aria-expanded={open}
            aria-controls="mobile-cat-dropdown"
          >
            <span className="h-3.5 w-3.5 rounded-sm bg-white/80" />
            Categories
            <ChevronDown
              className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
            />
          </button>

          {/* quick Close chip while panel is open */}
          {open && (
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="md:hidden inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs hover:bg-white/10"
            >
              <X className="h-3.5 w-3.5" />
              Close
            </button>
          )}

          {/* desktop mega menu */}
          <div className="hidden md:block w-full">
            <MegaMenu />
          </div>
        </div>

        {/* mobile dropdown anchored below the bar */}
        <div id="mobile-cat-dropdown" className="relative">
          <MobileCategoryDropdown open={open} onClose={() => setOpen(false)} />
        </div>
      </div>
    </div>
  );
}
