// src/app/checkout/page.tsx
import AddressForm, { type Address } from "./../../app/components/forms/AddressForm";

export default function CheckoutPage() {
  const saveAddress = async (addr: Address) => {
    // TODO: call your API
    await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ address: addr }),
    });
  };

  return (
    <main className="container mx-auto px-4 sm:px-6 py-6">
      <h1 className="text-xl md:text-2xl font-bold mb-4">Checkout</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr,380px]">
        <section className="rounded-2xl border bg-white p-4">
          <h2 className="font-semibold mb-3">Shipping Address</h2>
          <AddressForm onSubmit={saveAddress} submitLabel="Save & Continue" />
        </section>

        <aside className="rounded-2xl border bg-white p-4 h-max">…order summary…</aside>
      </div>
    </main>
  );
}
