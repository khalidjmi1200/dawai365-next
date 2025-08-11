// src/app/account/prescriptions/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Item = {
  name: string;
  url: string;
  size: number;
  type: "image" | "pdf";
  created_at?: string;
};

export default function PrescriptionsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [uploading, setUploading] = useState(false);

  async function load() {
    setErr("");
    setLoading(true);
    try {
      const r = await fetch("/api/account/prescriptions", { cache: "no-store" });
      if (!r.ok) throw new Error("Failed to load prescriptions");
      const j = await r.json();
      setItems(j.items || []);
    } catch (e: any) {
      setErr(e?.message || "Failed to load prescriptions");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function onUpload(file: File) {
    const fd = new FormData();
    fd.append("file", file);
    setUploading(true);
    setErr("");
    try {
      const r = await fetch("/api/account/prescriptions", { method: "POST", body: fd });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        throw new Error(j?.message || "Upload failed");
      }
      await load();
    } catch (e: any) {
      setErr(e?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function onDelete(name: string) {
    if (!confirm("Delete this file?")) return;
    const r = await fetch(`/api/account/prescriptions/${encodeURIComponent(name)}`, { method: "DELETE" });
    if (r.ok) setItems((list) => list.filter((i) => i.name !== name));
  }

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Prescriptions</h1>

      {/* Upload box */}
      <div className="rounded-2xl border bg-white p-4">
        <div className="text-sm font-medium mb-2">Upload a prescription (JPG/PNG/PDF)</div>
        <label className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-gray-50 cursor-pointer">
          <input
            type="file"
            accept="image/jpeg,image/png,application/pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onUpload(f);
            }}
            disabled={uploading}
          />
          {uploading ? "Uploading…" : "Choose file"}
        </label>
        <p className="mt-1 text-xs text-slate-500">Max size: 10 MB</p>
        {err && <div className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>}
      </div>

      {/* List */}
      <div className="rounded-2xl border bg-white p-2 md:p-4">
        {loading ? (
          <div className="text-sm text-slate-600">Loading…</div>
        ) : items.length === 0 ? (
          <div className="text-sm text-slate-600">No prescriptions yet.</div>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {items.map((it) => (
              <li key={it.name} className="rounded-xl border p-3 flex items-center gap-3">
                {it.type === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={it.url} alt="" className="h-16 w-16 rounded object-cover ring-1 ring-slate-200" />
                ) : (
                  <span className="grid h-16 w-16 place-items-center rounded ring-1 ring-slate-200 text-slate-500">
                    PDF
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{decodeURIComponent(it.name)}</div>
                  <div className="text-xs text-slate-600">
                    {(it.size / 1024).toFixed(0)} KB {it.created_at ? `• ${new Date(it.created_at).toLocaleDateString()}` : ""}
                  </div>
                  <div className="mt-1 flex gap-3 text-xs">
                    <a href={it.url} target="_blank" rel="noreferrer" className="text-blue-700 hover:underline">View</a>
                    <button onClick={() => onDelete(it.name)} className="text-red-600 hover:underline">Delete</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
