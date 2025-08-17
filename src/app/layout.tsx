import "./globals.css";
import type { Metadata } from "next";

import Header from "./components/layout/header";
import Footer from "./components/layout/footer";
import { fetchStoreJSON } from "./lib/medusa-server";
import { CategoriesProvider, type Cat } from "./contexts/categories-context";

import { AuthProvider } from "./contexts/auth-context";
import { AuthModalProvider } from "./contexts/auth-modal";
import AuthModal from "./components/auth/AuthModal";
import AuthModalAutoOpen from "./components/auth/AuthModalAutoOpen";
import { Manrope } from "next/font/google";

import { CartProvider } from "@/contexts/cart-context";
import CartSheet from "@/components/layout/cart/CartSheet"; // mount drawer globally

// ✅ Correct path for shadcn toaster in your repo
import { Toaster } from "@/components/ui/toaster";
import WhatsAppFab from "./components/layout/shared/WhatsAppFab";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Dawai365 – Online Medical Store",
  description: "Licensed pharmacy. Genuine medicines, fast delivery.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { product_categories } = await fetchStoreJSON<{ product_categories: Cat[] }>(
    "/product-categories?include_descendants_tree=true",
    { revalidate: 300 }
  );

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:FILL,GRAD,opsz,wght@0,0,24,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={`${manrope.variable} font-sans antialiased text-neutral-900 bg-background h-full`}>
        <AuthProvider>
          <AuthModalProvider>
            <CartProvider>
              <CategoriesProvider initialData={product_categories}>
                <div className="flex min-h-screen flex-col">
                  <Header />
                          <WhatsAppFab bottom={24} right={20} />

                  <main className="flex-1">{children}</main>
                  <Footer />
                  {/* ✅ Toaster mounted once, globally */}
                  <Toaster />
                </div>

                {/* Cart drawer lives here so it's available everywhere */}
                <CartSheet /* nonBlocking={true} if you want click-through */ />
              </CategoriesProvider>

              {/* Global auth modal controls */}
              <AuthModal />
              <AuthModalAutoOpen />
            </CartProvider>
          </AuthModalProvider>
        </AuthProvider>
         {/* Floating WhatsApp button */}
      </body>
    </html>
  );
}
