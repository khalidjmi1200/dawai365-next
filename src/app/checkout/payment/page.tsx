// src/app/checkout/payment/page.tsx
import PaymentMethodStep from "../steps/PaymentMethodStep";

export const metadata = { title: "Payment" };

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl">
      <h1 className="p-4 text-2xl font-semibold">Payment</h1>
      <PaymentMethodStep />
    </main>
  );
}
