// src/app/checkout/steps/ShippingOptionsStep.tsx
"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ShippingOptionsStep() {
  const [options, setOptions] = useState<any[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();

  async function load() {
    setLoading(true);
    setErr(null);
    try {
      const res = await fetch("/api/cart/shipping-options", { cache: "no-store" });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setOptions(data?.shipping_options || []);
    } catch (e: any) {
      setErr(e?.message || "Failed to load shipping options");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  async function continueWithSelection() {
    if (!selected) return;
    const r = await fetch("/api/cart/shipping-options/select", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ option_id: selected }),
    });
    if (!r.ok) {
      alert("Could not select shipping");
      return;
    }
    // ✅ move to payment so we can create payment session next
    router.push("/checkout/payment");
  }

  if (loading) return <p className="p-4">Loading shipping options…</p>;
  if (err) return (
    <div className="p-4 space-y-2">
      <p className="text-red-600">{err}</p>
      <button className="px-3 py-1 border rounded" onClick={() => load()}>Retry</button>
    </div>
  );
  if (!options.length) return <p className="p-4">Add items and a valid address to see shipping options.</p>;

  return (
    <div className="p-4 space-y-3">
      {options.map((opt: any) => (
        <label key={opt.id} className="flex items-center gap-2 border rounded p-3">
          <input type="radio" name="ship" value={opt.id} onChange={() => setSelected(opt.id)} />
          <div className="flex-1">
            <div className="font-medium">{opt.name}</div>
            <div className="text-sm opacity-80">
              {typeof opt.amount === "number" ? (opt.amount / 100).toFixed(2) : "—"} {opt.currency?.toUpperCase?.() ?? ""}
            </div>
          </div>
        </label>
      ))}
      <button
        className="px-4 py-2 rounded bg-black text-white disabled:opacity-60"
        disabled={!selected}
        onClick={continueWithSelection}
      >
        Continue
      </button>
    </div>
  );
}
