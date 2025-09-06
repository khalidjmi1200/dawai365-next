// src/app/checkout/shipping/page.tsx
import ShippingOptionsStep from "../steps/ShippingOptionsStep";

export const metadata = { title: "Delivery" };

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl">
      <h1 className="p-4 text-2xl font-semibold">Delivery</h1>
      <ShippingOptionsStep />
    </main>
  );
}
