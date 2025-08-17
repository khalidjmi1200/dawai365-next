"use client";

import { MessageCircle } from "lucide-react";
import { STORE_SETTINGS } from "@/data/store-settings";

function waLink(msg = "Hi, I need help with a product on Dawai365") {
  const raw = (STORE_SETTINGS.whatsapp || "").replace(/[^\d]/g, "");
  const text = encodeURIComponent(msg);
  return raw ? `https://wa.me/${raw}?text=${text}` : `https://wa.me/?text=${text}`;
}

export default function WhatsAppFab({
  bottom = 20,
  right = 20,
}: { bottom?: number; right?: number }) {
  return (
    <a
      href={waLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed z-50 inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-white shadow-lg transition hover:bg-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
      style={{ bottom, right }}
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline text-sm font-semibold">WhatsApp</span>
    </a>
  );
}
