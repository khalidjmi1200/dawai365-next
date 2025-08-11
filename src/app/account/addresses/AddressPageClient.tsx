"use client";

import AddressForm from "./../../../app/components/forms/AddressForm";

export default function AddressPageClient() {
  async function handleSubmit(values: any) {
    await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(values),
    });
    // toast etc…
  }

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Addresses</h1>
      <AddressForm onSubmit={handleSubmit} />
    </div>
  );
}
