"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Pencil, Trash2, PlusCircle, CheckCircle2, MapPin } from "lucide-react";
import AddressForm, { type Address } from "@/components/forms/AddressForm";

type UserAddress = Address & {
  id: string;
  is_default?: boolean | null;
  metadata?: Record<string, any> | null;
};

async function fetchJSON<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const res = await fetch(input, init);
  if (!res.ok) {
    const msg = await res.text().catch(() => "");
    throw new Error(msg || `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export default function CheckoutClient() {
  const router = useRouter();
  const sp = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [list, setList] = useState<UserAddress[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const data = await fetchJSON<any>("/api/account/addresses", { method: "GET" });
        const arr: UserAddress[] = Array.isArray(data?.addresses) ? data.addresses : Array.isArray(data) ? data : [];
        if (!mounted) return;
        setList(arr);
        const fromQuery = sp.get("address_id");
        const def = arr.find((a) => a.is_default) || arr[0] || null;
        setSelectedId(fromQuery || def?.id || null);
      } catch (e) {
        console.error("load addresses failed:", e);
        setList([]);
        setSelectedId(null);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [sp]);

  const selected = useMemo(() => list.find((a) => a.id === selectedId) || null, [list, selectedId]);

  const createAddress = async (addr: Address) => {
    setBusy(true);
    try {
      const data = await fetchJSON<any>("/api/account/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: addr }),
      });
      const created: UserAddress = data?.address ?? data;
      setList((prev) => [created, ...prev]);
      setSelectedId(created.id);
      setAdding(false);
    } finally {
      setBusy(false);
    }
  };

  const updateAddress = async (id: string, addr: Address) => {
    setBusy(true);
    try {
      const data = await fetchJSON<any>(`/api/account/addresses/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: addr }),
      });
      const updated: UserAddress = data?.address ?? data;
      setList((prev) => prev.map((a) => (a.id === id ? { ...a, ...updated } : a)));
      setEditingId(null);
      setSelectedId(id);
    } finally {
      setBusy(false);
    }
  };

  const deleteAddress = async (id: string) => {
    if (!confirm("Delete this address?")) return;
    setBusy(true);
    try {
      await fetchJSON(`/api/account/addresses/${id}`, { method: "DELETE" });
      setList((prev) => prev.filter((a) => a.id !== id));
      if (selectedId === id) setSelectedId(null);
    } finally {
      setBusy(false);
    }
  };

  const makeDefault = async (id: string) => {
    setBusy(true);
    try {
      await fetchJSON(`/api/account/addresses/${id}/default`, { method: "POST" });
      setList((prev) => prev.map((a) => ({ ...a, is_default: a.id === id })));
    } finally {
      setBusy(false);
    }
  };

  const continueToShipping = () => {
    if (!selected) return;
    // TODO: Patch cart shipping_address with `selected`
    router.push("/checkout?step=shipping");
  };

  return (
    <main
      className="container mx-auto px-4 sm:px-6 py-6"
      style={{ ["--sticky-top" as any]: "96px" }}
    >
      <h1 className="text-xl md:text-2xl font-bold mb-4">Checkout</h1>

      {/* 12-col grid so the summary sits on the right from md+ */}
      <div className="grid gap-6 md:grid-cols-12">
        {/* Left: Address section */}
        <section className="md:col-span-8 rounded-2xl border bg-white">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 font-bold">
                1
              </span>
              <div>
                <div className="text-sm font-semibold text-slate-900">Shipping Address</div>
                <div className="text-xs text-slate-500">Select an address or add a new one</div>
              </div>
            </div>
            {!adding && editingId == null && (
              <button
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold hover:bg-slate-50"
                onClick={() => setAdding(true)}
                disabled={busy}
              >
                <PlusCircle className="h-4 w-4" />
                Add New
              </button>
            )}
          </div>

          <div className="p-4">
            {adding && (
              <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50/40 p-3">
                <div className="mb-2 text-sm font-semibold text-emerald-900">New Address</div>
                <AddressForm
                  onSubmit={createAddress}
                  submitLabel={busy ? "Saving..." : "Save Address"}
                  disabled={busy}
                />
                <div className="mt-2">
                  <button
                    className="text-xs text-slate-600 hover:underline"
                    onClick={() => !busy && setAdding(false)}
                    disabled={busy}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="rounded-xl border p-3">
                    <div className="h-4 w-40 rounded bg-slate-100" />
                    <div className="mt-2 h-3 w-64 rounded bg-slate-100" />
                  </div>
                ))}
              </div>
            ) : list.length === 0 && !adding ? (
              <div className="rounded-xl border border-dashed p-4 text-sm text-slate-600">
                No saved addresses. Click <strong>Add New</strong> to create one.
              </div>
            ) : (
              <ul className="space-y-3">
                {list.map((a) => {
                  const isSelected = a.id === selectedId;
                  const isEditing = a.id === editingId;
                  return (
                    <li key={a.id} className="rounded-xl border">
                      {!isEditing ? (
                        <div className="flex items-start gap-3 p-3">
                          <label className="flex cursor-pointer items-start gap-3 flex-1">
                            <input
                              type="radio"
                              name="addr"
                              className="mt-1 h-4 w-4 accent-emerald-600"
                              checked={isSelected}
                              onChange={() => setSelectedId(a.id)}
                              disabled={busy}
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-slate-900 truncate">
                                  {a.first_name} {a.last_name}
                                </span>
                                {a.is_default ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                                    <CheckCircle2 className="h-3.5 w-3.5" /> Default
                                  </span>
                                ) : null}
                              </div>
                              <div className="mt-1 text-xs text-slate-600">
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="h-3.5 w-3.5" />
                                  {a.address_1}
                                  {a.address_2 ? `, ${a.address_2}` : ""}
                                  {", "}
                                  {a.city}, {a.province || a.state || ""} {a.postal_code}
                                  {a.country_code ? `, ${a.country_code.toUpperCase()}` : ""}
                                </span>
                                {a.phone ? <div className="mt-0.5">Phone: {a.phone}</div> : null}
                              </div>
                            </div>
                          </label>

                          <div className="flex shrink-0 items-center gap-1 pl-1">
                            {!a.is_default && (
                              <button
                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold hover:bg-slate-50"
                                onClick={() => makeDefault(a.id)}
                                disabled={busy}
                              >
                                Make default
                              </button>
                            )}
                            <button
                              className="rounded-lg border border-slate-200 bg-white p-2 hover:bg-slate-50"
                              onClick={() => setEditingId(a.id)}
                              disabled={busy}
                              title="Edit"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              className="rounded-lg border border-slate-200 bg-white p-2 text-red-600 hover:bg-red-50"
                              onClick={() => deleteAddress(a.id)}
                              disabled={busy}
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 bg-amber-50/40 border-amber-200 rounded-xl">
                          <div className="mb-2 text-sm font-semibold text-amber-900">Edit Address</div>
                          {/* @ts-expect-error AddressForm may accept `initial` or `defaultValues` */}
                          <AddressForm
                            initial={a}
                            onSubmit={(payload: Address) => updateAddress(a.id, payload)}
                            submitLabel={busy ? "Saving..." : "Save"}
                            disabled={busy}
                          />
                          <div className="mt-2">
                            <button
                              className="text-xs text-slate-600 hover:underline"
                              onClick={() => !busy && setEditingId(null)}
                              disabled={busy}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="mt-4 flex items-center justify-end">
              <button
                onClick={continueToShipping}
                disabled={!selected || busy}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                Save & Continue
              </button>
            </div>
          </div>
        </section>

        {/* Right: sticky summary */}
        <aside
          role="complementary"
          aria-label="Order summary"
className="md:col-span-4 md:col-start-9 md:w-full md:justify-self-start rounded-2xl border bg-white p-4 h-max md:sticky md:top-[var(--sticky-top,96px)]"        >
          <div className="mb-2 text-sm font-semibold">Order Summary</div>
          <div className="text-sm text-slate-600">
            Coming next: live cart totals &amp; coupon.
          </div>
        </aside>
      </div>
    </main>
  );
}
