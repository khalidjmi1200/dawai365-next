// src/app/account/addresses/page.tsx
import AddressForm, { type Address } from "./../../../app/components/forms/AddressForm";

export default function AddressesPage() {
  const onAdd = async (addr: Address) => {
    await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ address: addr }),
    });
  };

  return (
    <main className="container mx-auto px-4 sm:px-6 py-6">
      <h1 className="text-xl md:text-2xl font-bold mb-4">My Addresses</h1>
      {/* TODO: list existing addresses here */}
      <div className="rounded-2xl border bg-white p-4">
        <h2 className="font-semibold mb-3">Add a new address</h2>
        <AddressForm onSubmit={onAdd} submitLabel="Add address" />
      </div>
    </main>
  );
}
