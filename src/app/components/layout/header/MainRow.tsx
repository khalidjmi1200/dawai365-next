"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useStoreSettings } from "../../../hooks/use-store-settings";
import SearchBar from "./SearchBar";
import CartButton from "./CartButton";
import WhatsAppButton from "./WhatsAppButton";
import QuickContacts from "./QuickContacts";
import Logo from "../Logo";
import AccountMenu from "./AccountMenu";
import CartSheet from "../cart/CartSheet";

export default function MainRow() {
  const { data } = useStoreSettings();

  return (
    <div className="bg-white overflow-x-clip">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-2 md:gap-3 py-2">
          {/* Left: logo + (lg) contacts */}
          <div className="flex items-center min-w-0 gap-2">
            <Logo size="md" onDark={false} />
            <span className="hidden lg:inline-flex min-w-0">
              <QuickContacts />
            </span>
          </div>

          {/* Desktop/tablet search */}
          <div className="hidden md:block flex-1 min-w-0">
            <SearchBar size="lg" />
          </div>

          {/* Actions */}
          <div className="ml-auto flex items-center gap-3 md:gap-4 flex-wrap md:flex-nowrap">
            {/* ✅ Always visible. Compact on xs/sm via internal styles */}
            <span className="shrink-0">
              <WhatsAppButton compact />
            </span>

            <Link
              href="/wishlist"
              className="hidden md:inline text-gray-700 hover:text-black shrink-0"
              aria-label="Wishlist"
            >
              <Heart className="h-5 w-5" />
            </Link>

            <span className="shrink-0">
              <AccountMenu />
            </span>

            {/* Country chip – show from sm up */}
            <div className="hidden sm:inline-flex items-center gap-1 rounded-full border border-gray-200 px-2.5 h-8 text-sm text-gray-700 shrink-0">
              <span role="img" aria-label="India" className="text-base">🇮🇳</span>
              India
            </div>

            <span className="shrink-0">
              <CartSheet trigger={({ onClick, count }) => <CartButton count={count} onClick={onClick} />} />
            </span>
          </div>

          {/* Mobile search row */}
          <div className="w-full md:hidden">
            <SearchBar size="md" />
          </div>
        </div>
      </div>
    </div>
  );
}
