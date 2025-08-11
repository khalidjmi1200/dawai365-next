// src/app/layout.tsx
import "./globals.css";
import type { Metadata } from "next";
import Header from "./components/layout/header";
import Footer from "./components/layout/footer";
import { fetchStoreJSON } from "./lib/medusa-server";
import { CategoriesProvider, type Cat } from "./contexts/categories-context";

// ⬇️ auth modal context + the modal itself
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
        {/* Client boundary is fine inside a server layout */}
        <AuthModalProvider>
          <CategoriesProvider initialData={product_categories}>
            {/* Keep modal mounted once so Header/MainRow can open it */}
            <AuthModal />

            <div className="flex min-h-screen flex-col">
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
          </CategoriesProvider>
        </AuthModalProvider>
      </body>
    </html>
  );
}
