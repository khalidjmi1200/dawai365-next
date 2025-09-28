"use client";
import { useEffect, useState } from "react";
import FbtMini from "./FbtMini";
import { fixMediaUrl } from "@/lib/media";

type Recommendation = {
  id: string;
  title: string;
  handle: string;
  thumbnail?: string;
  score: number;
};

type Item = {
  id: string;
  title: string;
  priceMajor: number;
  currency: string;
  image: string;
  checked?: boolean;
};

export default function FbtReal({
  base,
  onAddBundle,
}: {
  base: Item;
  onAddBundle: (ids: string[]) => Promise<void> | void;
}) {
  const [recommendations, setRecommendations] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRecommendations() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_MEDUSA_API_URL}/products/${base.id}/recommendations`, {
          headers: {
            'x-publishable-api-key': process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY!,
          },
        });
        
        if (res.ok) {
          const data = await res.json();
          // Fetch full product details for each recommendation to get pricing
          const items = await Promise.all(
            (data.recommendations || []).slice(0, 2).map(async (rec: Recommendation) => {
              try {
                const productRes = await fetch(`${process.env.NEXT_PUBLIC_MEDUSA_API_URL}/products/${rec.handle}`, {
                  headers: {
                    'x-publishable-api-key': process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY!,
                  },
                });
                
                if (productRes.ok) {
                  const productData = await productRes.json();
                  const variant = productData.product?.variants?.[0];
                  const price = variant?.calculated_price?.calculated_amount || variant?.prices?.[0]?.amount || 19900;
                  
                  return {
                    id: rec.id,
                    title: rec.title,
                    priceMajor: Math.round(price / 100),
                    currency: base.currency,
                    image: fixMediaUrl(rec.thumbnail) || "/placeholder.svg",
                    checked: true,
                  };
                }
              } catch (error) {
                console.error(`Failed to fetch product ${rec.handle}:`, error);
              }
              
              // Fallback
              return {
                id: rec.id,
                title: rec.title,
                priceMajor: 199,
                currency: base.currency,
                image: fixMediaUrl(rec.thumbnail) || "/placeholder.svg",
                checked: true,
              };
            })
          );
          setRecommendations(items);
        }
      } catch (error) {
        console.error('Failed to fetch recommendations:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchRecommendations();
  }, [base.id, base.currency]);

  if (loading || recommendations.length === 0) {
    return null;
  }

  return (
    <FbtMini
      base={base}
      extras={recommendations}
      onAddBundle={onAddBundle}
    />
  );
}