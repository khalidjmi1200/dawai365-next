"use client";

import { Printer } from "lucide-react";

export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 text-white px-3 py-2 text-sm font-semibold hover:bg-black"
    >
      <Printer className="h-4 w-4" />
      Print
    </button>
  );
}
