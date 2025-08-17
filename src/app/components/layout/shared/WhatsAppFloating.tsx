// src/components/layout/WhatsAppFloating.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { STORE_SETTINGS } from "@/data/store-settings";

function toWaNumber(raw?: string) {
  if (!raw) return "";
  const digits = raw.replace(/[^\d+]/g, "");
  return digits.startsWith("+") ? digits.slice(1) : digits;
}

export default function WhatsAppFloating({
  prefill,
  hideOnPaths = ["/checkout"],
  show = true,
  className = "",
}: {
  prefill?: string;
  hideOnPaths?: string[];
  show?: boolean;
  className?: string;
}) {
  // Gate on mount to avoid reading window during SSR
  const [mounted, setMounted] = useState(false);
  const [href, setHref] = useState("");
  const [path, setPath] = useState("/");
  const [title, setTitle] = useState("");

  useEffect(() => {
    setMounted(true);
    setHref(window.location.href);
    setPath(window.location.pathname);
    setTitle(document.title);
  }, []);

  const number = toWaNumber(STORE_SETTINGS?.whatsapp || STORE_SETTINGS?.phone);
  const hidden = useMemo(
    () => hideOnPaths.some((p) => path.startsWith(p)),
    [hideOnPaths, path]
  );

  if (!show || !number || !mounted || hidden) return null;

  const msg =
    prefill ||
    `Hello ${STORE_SETTINGS.storeName}! I have a question about "${title}".\n\nLink: ${href}`;
  const waUrl = `https://wa.me/${number}?text=${encodeURIComponent(msg)}`;

  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className={[
        "fixed z-[60] right-4 bottom-4 md:right-6 md:bottom-6",
        "h-14 w-14 grid place-items-center rounded-full",
        "bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg",
        "border border-emerald-600/20 transition-transform active:scale-[0.98]",
        "px-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)]",
        className,
      ].join(" ")}
    >
      <svg aria-hidden="true" width="28" height="28" viewBox="0 0 32 32" fill="currentColor">
        <path d="M19.11 17.27c-.29-.14-1.68-.83-1.94-.92-.26-.1-.45-.14-.64.14-.19.29-.74.92-.91 1.11-.17.19-.34.21-.63.07-.29-.14-1.22-.45-2.32-1.45-.86-.77-1.44-1.72-1.6-2.01-.17-.29-.02-.45.12-.59.12-.12.29-.31.43-.48.14-.17.19-.29.29-.48.1-.19.05-.36-.02-.5-.07-.14-.64-1.55-.88-2.13-.23-.56-.47-.49-.64-.5l-.55-.01c-.19 0-.5.07-.76.36-.26.29-1 1-1 2.45 0 1.45 1.03 2.85 1.17 3.04.14.19 2.02 3.09 4.89 4.33.68.29 1.21.46 1.63.59.68.22 1.3.19 1.79.11.55-.08 1.68-.69 1.92-1.36.24-.67.24-1.25.17-1.36-.07-.11-.26-.17-.55-.31z" />
        <path d="M26.7 5.3C23.9 2.5 20.13 1 16.05 1 7.81 1 1.13 7.67 1.13 15.92c0 2.58.67 5.11 1.95 7.34L1 31l7.92-2.03c2.16 1.18 4.6 1.8 7.13 1.8 8.24 0 14.92-6.67 14.92-14.92 0-3.99-1.55-7.75-4.27-10.55zm-10.65 24.6c-2.2 0-4.35-.59-6.23-1.71l-.45-.27-4.7 1.21 1.26-4.58-.29-.47c-1.21-1.97-1.85-4.24-1.85-6.56 0-6.89 5.61-12.49 12.49-12.49 3.34 0 6.48 1.3 8.84 3.66 2.36 2.36 3.66 5.5 3.66 8.84 0 6.88-5.61 12.49-12.49 12.49z" />
      </svg>
    </a>
  );
}
