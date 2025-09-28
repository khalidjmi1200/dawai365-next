"use client";

import { useEffect, useState, use } from "react";
import { notFound } from "next/navigation";
import ProductGrid from "@/components/catalog/ProductGrid";
import { fetchStoreJSON } from "@/lib/medusa-server";

type Product = {
  id: string;
  title: string;
  href: string;
  thumbnail: string | null;
  subtitle?: string | null;
  price: number | null;
  currency_code: string | null;
};

export default function BrandPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [products, setProducts] = useState<Product[]>([]);
  const [brandName, setBrandName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchBrandData() {
      try {
        // First get brand info
        const brandsData = await fetchStoreJSON("/brands");
        const brand = brandsData.brands?.find((b: any) => b.slug === slug);
        
        if (!brand) {
          setError(true);
          return;
        }
        
        setBrandName(brand.manufacturer);
        
        // Map manufacturer names to API slugs
        const manufacturerMap: Record<string, string> = {
          'Cipla Ltd': 'cipla',
          'Mankind Pharma': 'mankind', 
          'Sun Pharma': 'sun',
          'Lupin Ltd': 'lupin',
          'Zydus Cadila': 'zydus',
          'Abbott': 'abbott',
          'Intas Pharma': 'intas',
          'Cadila Healthcare': 'cadila',
          'Elder Pharma': 'elder',
          'Torrent Pharma': 'torrent'
        };
        
        const manufacturerSlug = manufacturerMap[brand.manufacturer] || brand.manufacturer.toLowerCase();
        const productsData = await fetchStoreJSON(`/products/by-manufacturer/${manufacturerSlug}`);
        const transformedProducts = (productsData.products || []).map((p: any) => ({
          id: p.id,
          title: p.title,
          href: `/products/${p.handle || p.id}`,
          thumbnail: p.thumbnail,
          subtitle: p.subtitle,
          price: null,
          currency_code: "INR"
        }));
        setProducts(transformedProducts);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    
    fetchBrandData();
  }, [slug]);

  if (error) {
    notFound();
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 sm:px-6 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-64 mb-4" />
          <div className="h-4 bg-slate-200 rounded w-32 mb-8" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-64 bg-slate-200 rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">{brandName} Products</h1>
        <p className="text-slate-600 mt-2">
          {products.length} product{products.length !== 1 ? 's' : ''} available
        </p>
      </div>
      
      <ProductGrid items={products} loading={loading} />
    </div>
  );
}