// src/app/layout.tsx
import "./globals.css";
import type { Metadata } from "next";
import Header from "./components/layout/header";
import Footer from "./components/layout/footer";
import { fetchStoreJSON } from "./lib/medusa-server";
import { CategoriesProvider, type Cat } from "./contexts/categories-context";

import { AuthProvider } from "./contexts/auth-context";     // ⬅️ add
import { AuthModalProvider } from "./contexts/auth-modal";
import AuthModal from "./components/auth/AuthModal";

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
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <AuthProvider> {/* ⬅️ wrap everything */}
          <AuthModalProvider>
            <CategoriesProvider initialData={product_categories}>
              <AuthModal />
              <div className="flex min-h-screen flex-col">
                <Header />
                <main className="flex-1">{children}</main>
                <Footer />
              </div>
            </CategoriesProvider>
          </AuthModalProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
