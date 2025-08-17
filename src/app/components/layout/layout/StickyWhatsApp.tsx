"use client";

import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { STORE_SETTINGS } from "@/data/store-settings";

function digitsOnly(input: string) {
  return (input || "").replace(/[^\d]/g, "");
}

export default function StickyWhatsApp() {
  const pathname = usePathname();

  const href = useMemo(() => {
    const phone = digitsOnly(STORE_SETTINGS.whatsapp || STORE_SETTINGS.phone);
    const msg = encodeURIComponent(
      `Hi Dawai365 👋\nI need help with: ${typeof window !== "undefined" ? window.location.href : pathname}`
    );
    return `https://wa.me/${phone}?text=${msg}`;
  }, [pathname]);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="
        fixed right-4 bottom-4 z-50
        inline-flex items-center gap-2
        rounded-full px-4 py-3
        shadow-lg ring-1 ring-black/5
        bg-[#25D366] text-white
        hover:brightness-95 active:brightness-90 transition
        mb-[env(safe-area-inset-bottom)]
      "
    >
      <MessageCircle className="h-5 w-5" aria-hidden />
      <span className="font-medium">WhatsApp</span>
    </a>
  );
}
