// src/components/seo/OrganizationJsonLd.tsx
import { headers } from "next/headers";
import { STORE_SETTINGS } from "@/data/store-settings";

export default async function OrganizationJsonLd() {
  const h = await headers();
  const proto = h.get("x-forwarded-proto") ?? "http";
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const origin = `${proto}://${host}`;

  const { storeName, supportEmail, phone, whatsapp, hours, address, social } = STORE_SETTINGS;

  // Best-effort normalize opening hours string → "Mo-Su 09:00-21:00"
  const openingHours = (() => {
    const m = hours.match(/(\d{1,2}:\d{2})[–-](\d{1,2}:\d{2}).*Mon.*Sun/i);
    if (m) return [`Mo-Su ${m[1]}-${m[2]}`];
    return undefined;
  })();

  const sameAs = [social.instagram, social.facebook, social.x, social.linkedin].filter(Boolean);

  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${origin}#org`,
    url: origin,
    name: storeName,
    legalName: storeName,
    email: supportEmail,
    address: {
      "@type": "PostalAddress",
      streetAddress: address,
      addressCountry: "IN",
    },
    contactPoint: [
      phone && {
        "@type": "ContactPoint",
        telephone: phone,
        contactType: "customer support",
        availableLanguage: ["en"],
      },
      whatsapp && {
        "@type": "ContactPoint",
        telephone: whatsapp,
        contactType: "WhatsApp",
        availableLanguage: ["en"],
      },
    ].filter(Boolean),
    openingHours,
    sameAs,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
