// src/app/components/layout/header/MainRow.tsx
"use client";

import Link from "next/link";
import { User, Heart } from "lucide-react";
import { useStoreSettings } from "../../../hooks/use-store-settings";
import SearchBar from "./SearchBar";
import CartButton from "./CartButton";
import WhatsAppButton from "./WhatsAppButton";
import QuickContacts from "./QuickContacts";
import Logo from "../Logo";
import CartSheet from "../cart/CartSheet";
import { useAuthModal } from "../../../contexts/auth-modal";

export default function MainRow() {
  const { data } = useStoreSettings();
  const { openLogin } = useAuthModal(); // provided by AuthModalProvider

  return (
    <div className="bg-white">
      <div className="container mx-auto px-4 sm:px-6">
        <div
          className="
            grid items-center gap-2 md:gap-3 py-2
            grid-cols-[1fr,auto]
            md:grid-cols-[auto,max-content,1fr,auto]
          "
        >
          {/* Logo */}
          <div className="order-1 md:order-1 md:col-start-1 flex items-center">
            <Logo size="md" onDark={false} />
          </div>

          {/* Contacts (≥ lg) */}
          <div className="hidden lg:flex items-center md:order-2 md:col-start-2">
            <QuickContacts />
          </div>

          {/* Search */}
          <div className="order-3 md:order-3 col-span-2 md:col-span-1 md:col-start-3 min-w-0 md:min-w-[640px]">
            <div className="md:hidden mb-2">
              <SearchBar size="lg" />
            </div>
            <div className="hidden md:block">
              <SearchBar size="lg" />
            </div>
          </div>

          {/* Actions */}
          <div className="order-2 md:order-4 md:col-start-4 justify-self-end flex items-center gap-3 md:gap-4 whitespace-nowrap">
            <span className="md:hidden">
              <WhatsAppButton />
            </span>

            <Link href="/wishlist" className="hidden md:inline text-gray-700 hover:text-black" aria-label="Wishlist">
              <Heart className="h-5 w-5" />
            </Link>

            <button
              onClick={openLogin}
              className="hidden md:inline-flex items-center gap-1 text-sm text-gray-700 hover:text-black"
              aria-label="Login or register"
            >
              <User className="h-5 w-5" />
              <span>Login / Register</span>
            </button>

            <div className="hidden sm:inline-flex items-center gap-1 rounded-full border border-gray-200 px-2.5 h-8 text-sm text-gray-700">
              <span role="img" aria-label="India" className="text-base">🇮🇳</span>
              India
            </div>

            <CartSheet
              trigger={({ onClick, count }) => (
                <CartButton count={count} onClick={onClick} />
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
