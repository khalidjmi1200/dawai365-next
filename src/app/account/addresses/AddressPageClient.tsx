"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Address = {
  id: string;
  first_name?: string;
  last_name?: string;
  address_1?: string;
  address_2?: string;
  city?: string;
  province?: string;
  postal_code?: string;
  country_code?: string; // always "in"
  phone?: string;
};

export default function AddressPageClient() {
  const [items, setItems] = useState<Address[]>([]);
  const [defaultId, setDefaultId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);

  async function load() {
    setErr("");
    setLoading(true);
    try {
      const r = await fetch("/api/account/addresses", {
        credentials: "include",
        cache: "no-store",
      });
      if (!r.ok) throw new Error("Failed to load addresses");
      const j = await r.json();
      setItems(j.addresses || []);
      setDefaultId(j.default_id || null);
    } catch (e: any) {
      setErr(e?.message || "Failed to load addresses");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(values: Partial<Address>) {
    const r = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...values, country_code: "in" }), // force IN
      credentials: "include",
    });
    if (!r.ok)
      throw new Error((await r.json().catch(() => ({})))?.message || "Create failed");
    setShowAdd(false);
    await load();
  }

  async function handleUpdate(id: string, values: Partial<Address>) {
    const r = await fetch(`/api/account/addresses/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...values, country_code: "in" }), // force IN
      credentials: "include",
    });
    if (!r.ok)
      throw new Error((await r.json().catch(() => ({})))?.message || "Update failed");
    setEditing(null);
    await load();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this address?")) return;
    const r = await fetch(`/api/account/addresses/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!r.ok) throw new Error("Delete failed");
    await load();
  }

  async function handleSetDefault(id: string) {
    const r = await fetch(`/api/account/addresses/${id}/default`, {
      method: "POST",
      credentials: "include",
    });
    if (!r.ok) throw new Error("Set default failed");
    setDefaultId(id);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">Addresses</h1>
        <button
          className="rounded-lg border px-3 py-1.5 text-sm hover:bg-gray-50"
          onClick={() => setShowAdd(true)}
        >
          Add address
        </button>
      </div>

      {err && (
        <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>
      )}

      {loading ? (
        <div className="text-sm text-slate-600">Loading…</div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border p-4 text-sm text-slate-600">
          No addresses yet. Click <b>Add address</b> to create one.
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((a) => (
            <div key={a.id} className="rounded-xl border bg-white p-4">
              <div className="mb-2 flex items-center justify-between">
                <div className="text-sm font-medium">
                  {[a.first_name, a.last_name].filter(Boolean).join(" ") || "—"}
                </div>
                {defaultId === a.id && (
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                    Default
                  </span>
                )}
              </div>
              <div className="text-sm text-slate-600">
                {a.address_1} {a.address_2 && `, ${a.address_2}`}
                {a.city && `, ${a.city}`} {a.province && `, ${a.province}`}{" "}
                {a.postal_code && ` - ${a.postal_code}`}
                {/* Always show India */}
                <div>India (IN)</div>
                {a.phone && <div className="mt-1">📞 {a.phone}</div>}
              </div>

              <div className="mt-3 flex gap-2">
                <button
                  className="rounded-lg border px-3 py-1.5 text-sm hover:bg-gray-50"
                  onClick={() => setEditing(a)}
                >
                  Edit
                </button>
                <button
                  className="rounded-lg border px-3 py-1.5 text-sm hover:bg-gray-50"
                  onClick={() => handleDelete(a.id)}
                >
                  Delete
                </button>
                {defaultId !== a.id && (
                  <button
                    className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-black"
                    onClick={() => handleSetDefault(a.id)}
                  >
                    Set default
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <AddressEditor
          title="Add address"
          onCancel={() => setShowAdd(false)}
          onSubmit={(vals) => handleCreate(vals)}
        />
      )}
      {editing && (
        <AddressEditor
          title="Edit address"
          initial={editing}
          onCancel={() => setEditing(null)}
          onSubmit={(vals) => handleUpdate(editing.id, vals)}
        />
      )}
    </div>
  );
}

function AddressEditor({
  title,
  initial,
  onCancel,
  onSubmit,
}: {
  title: string;
  initial?: Partial<Address>;
  onCancel: () => void;
  onSubmit: (vals: Partial<Address>) => void | Promise<void>;
}) {
  const [form, setForm] = useState<Partial<Address>>({
    first_name: initial?.first_name || "",
    last_name: initial?.last_name || "",
    address_1: initial?.address_1 || "",
    address_2: initial?.address_2 || "",
    city: initial?.city || "",
    province: initial?.province || "",
    postal_code: initial?.postal_code || "",
    // force IN and don't allow editing
    country_code: "in",
    phone: initial?.phone || "",
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  function upd<K extends keyof Address>(k: K, v: Address[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function save() {
    setErr("");
    setSaving(true);
    try {
      await onSubmit({ ...form, country_code: "in" }); // enforce IN on submit too
    } catch (e: any) {
      setErr(e?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-xl border bg-white p-4">
      <div className="mb-2 flex items-center justify-between">
        <div className="text-sm font-semibold">{title}</div>
        <button
          className="rounded-lg border px-3 py-1.5 text-sm hover:bg-gray-50"
          onClick={onCancel}
        >
          Close
        </button>
      </div>
      {err && (
        <div className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {err}
        </div>
      )}
      <div className="grid gap-3 md:grid-cols-2">
        <Text
          label="First name"
          value={form.first_name!}
          onChange={(v) => upd("first_name", v)}
        />
        <Text
          label="Last name"
          value={form.last_name!}
          onChange={(v) => upd("last_name", v)}
        />
        <Text
          label="Address line 1"
          value={form.address_1!}
          onChange={(v) => upd("address_1", v)}
        />
        <Text
          label="Address line 2"
          value={form.address_2!}
          onChange={(v) => upd("address_2", v)}
        />
        <Text label="City" value={form.city!} onChange={(v) => upd("city", v)} />
        <Text
          label="State/Province"
          value={form.province!}
          onChange={(v) => upd("province", v)}
        />
        <Text
          label="Pincode"
          value={form.postal_code!}
          onChange={(v) => upd("postal_code", v)}
        />

        {/* Country fixed to India */}
        <label className="block">
          <div className="mb-1 text-xs font-medium text-slate-600">Country</div>
          <div className="h-10 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm leading-10 text-slate-700">
            India (IN)
          </div>
        </label>

        <Text label="Phone" value={form.phone!} onChange={(v) => upd("phone", v)} />
      </div>
      <div className="mt-3 flex gap-2">
        <button
          className="rounded-lg border px-3 py-1.5 text-sm hover:bg-gray-50"
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-black disabled:opacity-60"
          onClick={save}
          disabled={saving}
        >
          {saving ? "Saving…" : "Save"}
        </button>
      </div>
    </div>
  );
}

function Text({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <div className="mb-1 text-xs font-medium text-slate-600">{label}</div>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-slate-400"
      />
    </label>
  );
}
