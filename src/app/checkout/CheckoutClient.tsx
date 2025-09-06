// src/app/checkout/CheckoutClient.tsx
"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useCart } from "@/contexts/cart-context";

export default function CheckoutClient() {
  const router = useRouter();
  const { setContact, setShippingAddress, setBillingAddress } = useCart();

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Keep country *out* of client payload; API will coerce it to a region-allowed code.
  const [shippingAddress, setShipping] = useState<Record<string, any>>({});
  const [billingAddress, setBilling] = useState<Record<string, any>>({});
  const [billingSameAsShipping, setBillingSameAsShipping] = useState(true);

  const submittingRef = useRef(false);

  async function handleContinue() {
    if (submittingRef.current) return;
    submittingRef.current = true;
    try {
      if (email) await setContact(email, phone);

      // Let the server pick a valid country for the cart’s region.
      await setShippingAddress(shippingAddress);
      await setBillingAddress(billingSameAsShipping ? shippingAddress : billingAddress);

      // Go to shipping step (then payment → review)
      router.push("/checkout/shipping");
      
    } finally {
      submittingRef.current = false;
    }
  }

  return (
    <div className="mx-auto max-w-4xl p-4 space-y-6">
      {/* Contact */}
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Contact</h2>
        <div className="grid gap-2 md:grid-cols-2">
          <input className="border rounded px-3 py-2" placeholder="Email" value={email}
                 onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" />
          <input className="border rounded px-3 py-2" placeholder="Phone (optional)" value={phone}
                 onChange={(e) => setPhone(e.target.value)} type="tel" autoComplete="tel" />
        </div>
      </section>

      {/* Shipping */}
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Shipping Address</h2>
        <input className="border rounded px-3 py-2 w-full" placeholder="Address Line 1"
               onChange={(e) => setShipping((s) => ({ ...s, address_1: e.target.value }))} autoComplete="address-line1" />
        <div className="grid gap-2 md:grid-cols-3">
          <input className="border rounded px-3 py-2" placeholder="City"
                 onChange={(e) => setShipping((s) => ({ ...s, city: e.target.value }))} autoComplete="address-level2" />
          <input className="border rounded px-3 py-2" placeholder="State/Province"
                 onChange={(e) => setShipping((s) => ({ ...s, province: e.target.value }))} autoComplete="address-level1" />
          <input className="border rounded px-3 py-2" placeholder="Postal Code"
                 onChange={(e) => setShipping((s) => ({ ...s, postal_code: e.target.value }))} autoComplete="postal-code" />
        </div>
        <div className="grid gap-2 md:grid-cols-3">
          <input className="border rounded px-3 py-2" placeholder="First Name"
                 onChange={(e) => setShipping((s) => ({ ...s, first_name: e.target.value }))} autoComplete="given-name" />
          <input className="border rounded px-3 py-2" placeholder="Last Name"
                 onChange={(e) => setShipping((s) => ({ ...s, last_name: e.target.value }))} autoComplete="family-name" />
        </div>
      </section>

      {/* Billing */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <input id="same" type="checkbox" checked={billingSameAsShipping}
                 onChange={(e) => setBillingSameAsShipping(e.target.checked)} />
          <label htmlFor="same">Billing address same as shipping</label>
        </div>

        {!billingSameAsShipping && (
          <div className="space-y-2">
            <h3 className="font-medium">Billing Address</h3>
            <input className="border rounded px-3 py-2 w-full" placeholder="Address Line 1"
                   onChange={(e) => setBilling((s) => ({ ...s, address_1: e.target.value }))} autoComplete="address-line1" />
            <div className="grid gap-2 md:grid-cols-3">
              <input className="border rounded px-3 py-2" placeholder="City"
                     onChange={(e) => setBilling((s) => ({ ...s, city: e.target.value }))} autoComplete="address-level2" />
              <input className="border rounded px-3 py-2" placeholder="State/Province"
                     onChange={(e) => setBilling((s) => ({ ...s, province: e.target.value }))} autoComplete="address-level1" />
              <input className="border rounded px-3 py-2" placeholder="Postal Code"
                     onChange={(e) => setBilling((s) => ({ ...s, postal_code: e.target.value }))} autoComplete="postal-code" />
            </div>
            <div className="grid gap-2 md:grid-cols-3">
              <input className="border rounded px-3 py-2" placeholder="First Name"
                     onChange={(e) => setBilling((s) => ({ ...s, first_name: e.target.value }))} autoComplete="given-name" />
              <input className="border rounded px-3 py-2" placeholder="Last Name"
                     onChange={(e) => setBilling((s) => ({ ...s, last_name: e.target.value }))} autoComplete="family-name" />
            </div>
          </div>
        )}
      </section>

      <div className="pt-4 border-t">
        <button className="px-4 py-2 rounded bg-black text-white" onClick={handleContinue}>
          Continue
        </button>
      </div>
    </div>
  );
}
