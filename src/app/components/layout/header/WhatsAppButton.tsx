"use client";

import { FaWhatsapp } from "react-icons/fa";
import { useStoreSettings } from "../../../hooks/use-store-settings";

export default function WhatsAppButton({ compact = false }: { compact?: boolean }) {
  const { data } = useStoreSettings();
  if (!data?.whatsapp) return null;

  const wa = data.whatsapp.replace(/\D/g, "");
  const phone = data.phone ?? data.whatsapp;

  const base = "inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 text-green-700 hover:bg-green-100";
  const sizing = compact ? "px-2 h-6 text-[12px]" : "px-3 h-8 text-sm font-medium";

  return (
    <a
      href={`https://wa.me/${wa}`}
      target="_blank"
      rel="noopener noreferrer"
      className={`${base} ${sizing}`}
      aria-label="Chat on WhatsApp"
    >
      <FaWhatsapp className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
      <span className="hidden sm:inline">{phone}</span>
      <span className="sm:hidden">WhatsApp</span>
    </a>
  );
}
