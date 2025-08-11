"use client";

import { FaWhatsapp } from "react-icons/fa";
import { Phone, Mail } from "lucide-react";
import { useStoreSettings } from "../../../hooks/use-store-settings";

export default function QuickContacts({ className = "" }: { className?: string }) {
  const { data } = useStoreSettings();

  const wa = data?.whatsapp?.replace(/\D/g, "");
  const phone = data?.phone || data?.whatsapp;
  const email = data?.supportEmail;

  return (
    <div className={`hidden md:flex items-center gap-4 text-[13px] text-gray-700 ${className}`}>
      {wa && (
        <a
          href={`https://wa.me/${wa}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 hover:text-black"
        >
          <FaWhatsapp className="h-4 w-4 text-green-600" />
          <span>WhatsApp</span>
        </a>
      )}

      {phone && (
        <a
          href={`tel:${phone.replace(/\s+/g, "")}`}
          className="inline-flex items-center gap-1.5 hover:text-black"
        >
          <Phone className="h-4 w-4" />
          <span>{phone}</span>
        </a>
      )}

      {email && (
        <a
          href={`mailto:${email}`}
          className="inline-flex items-center gap-1.5 hover:text-black"
        >
          <Mail className="h-4 w-4" />
          <span>Email</span>
        </a>
      )}
    </div>
  );
}
