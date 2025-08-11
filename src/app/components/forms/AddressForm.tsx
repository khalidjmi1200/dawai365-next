// src/app/components/forms/AddressForm.tsx
"use client";

import { useState } from "react";

export type Address = {
  name: string;
  phone: string;      // +91XXXXXXXXXX
  email?: string;
  line1: string;
  line2?: string;
  landmark?: string;
  pincode: string;
  city: string;
  state: string;
  saveAsDefault?: boolean;
};

export default function AddressForm({
  initial,
  onSubmit,
  saving,
  submitLabel = "Save address",
}: {
  initial?: Partial<Address>;
  onSubmit: (addr: Address) => Promise<void> | void;
  saving?: boolean;
  submitLabel?: string;
}) {
  const [form, setForm] = useState<Address>({
    name: initial?.name ?? "",
    phone: initial?.phone ?? "",
    email: initial?.email ?? "",
    line1: initial?.line1 ?? "",
    line2: initial?.line2 ?? "",
    landmark: initial?.landmark ?? "",
    pincode: initial?.pincode ?? "",
    city: initial?.city ?? "",
    state: initial?.state ?? "",
    saveAsDefault: true,
  });

  const set = (k: keyof Address) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    const mobile = form.phone.replace(/\D/g, "");
    if (!/^\+?91\d{10}$/.test(form.phone) && !/^[6-9]\d{9}$/.test(mobile)) {
      alert("Enter a valid Indian mobile number.");
      return;
    }
    if (!/^\d{6}$/.test(form.pincode)) {
      alert("Enter a valid 6-digit pincode.");
      return;
    }

    const normalized: Address = {
      ...form,
      phone: form.phone.startsWith("+91") ? form.phone : `+91${mobile.slice(-10)}`,
    };

    await onSubmit(normalized);
  };

  return (
    <form className="grid gap-3" onSubmit={submit}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input className="inp" placeholder="Full name" required value={form.name} onChange={set("name")} />
        <div className="flex">
          <span className="chip">+91</span>
          <input className="inp flex-1 rounded-l-none" placeholder="Mobile number" required value={form.phone.replace(/^\+91/, "")} onChange={set("phone")} />
        </div>
      </div>

      <input className="inp" placeholder="Email (optional)" type="email" value={form.email} onChange={set("email")} />

      <input className="inp" placeholder="Address line 1" required value={form.line1} onChange={set("line1")} />
      <input className="inp" placeholder="Address line 2 (optional)" value={form.line2} onChange={set("line2")} />
      <input className="inp" placeholder="Landmark (optional)" value={form.landmark} onChange={set("landmark")} />

      <div className="grid grid-cols-3 gap-3">
        <input className="inp" placeholder="Pincode" required value={form.pincode} onChange={set("pincode")} maxLength={6} />
        <input className="inp" placeholder="City" required value={form.city} onChange={set("city")} />
        <input className="inp" placeholder="State" required value={form.state} onChange={set("state")} />
      </div>

      <label className="mt-1 text-sm text-slate-700 inline-flex gap-2 items-center">
        <input type="checkbox" checked={!!form.saveAsDefault} onChange={e => setForm(f => ({ ...f, saveAsDefault: e.target.checked }))} />
        Save to my address book & make default
      </label>

      <button
        type="submit"
        className="h-10 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60"
        disabled={saving}
      >
        {saving ? "Saving…" : submitLabel}
      </button>

      {/* local styles for inputs */}
      <style jsx>{`
        .inp {
          height: 40px;
          border-radius: 12px;
          border: 1px solid rgb(203 213 225); /* slate-300 */
          padding: 0 12px;
          font-size: 0.9rem;
          outline: none;
        }
        .inp:focus { border-color: rgb(148 163 184); } /* slate-400 */
        .chip {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 40px;
          padding: 0 12px;
          border: 1px solid rgb(203 213 225);
          border-right: 0;
          border-radius: 12px 0 0 12px;
          background: rgb(248 250 252);
          color: rgb(71 85 105);
          font-size: 0.9rem;
        }
      `}</style>
    </form>
  );
}
