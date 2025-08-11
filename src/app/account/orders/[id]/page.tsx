// src/app/account/orders/[id]/page.tsx
import OrderDetailClient from "./OrderDetailClient";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;  // ✅ await the params
  return <OrderDetailClient id={id} />;
}
