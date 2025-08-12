"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import PdfThumb from "./PdfThumb";

type Item = {
  name: string;
  url: string;
  size: number;
  type: "image" | "pdf";
  created_at?: string;
};

const MAX_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED = ["image/jpeg", "image/png", "application/pdf"];

export default function PrescriptionsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [viewer, setViewer] = useState<Item | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);

  async function load() {
    setErr("");
    setLoading(true);
    try {
      const r = await fetch("/api/account/prescriptions", { cache: "no-store" });
      if (!r.ok) throw new Error("Failed to load prescriptions");
      const j = await r.json();
      const list: Item[] = (j.items || []) as Item[];
      list.sort((a, b) => {
        const ta = a.created_at ? +new Date(a.created_at) : 0;
        const tb = b.created_at ? +new Date(b.created_at) : 0;
        return tb - ta;
      });
      setItems(list);
    } catch (e: any) {
      setErr(e?.message || "Failed to load prescriptions");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && setViewer(null);
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, []);

  async function uploadOne(file: File) {
    const fd = new FormData();
    fd.append("file", file);
    const r = await fetch("/api/account/prescriptions", { method: "POST", body: fd });
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      throw new Error(j?.message || `Upload failed for ${file.name}`);
    }
  }

  async function onFilesSelected(files: FileList | File[]) {
    setErr("");
    if (!files || (files as any).length === 0) return;
    setBusy(true);

    const arr = Array.from(files);
    const bad = arr.find((f) => !ALLOWED.includes(f.type) || f.size > MAX_SIZE);
    if (bad) {
      setBusy(false);
      setErr(
        bad.size > MAX_SIZE
          ? `“${bad.name}” exceeds 10 MB.`
          : `“${bad.name}” is not a supported type (JPG, PNG, PDF).`
      );
      return;
    }

    try {
      for (const f of arr) await uploadOne(f);
      await load();
    } catch (e: any) {
      setErr(e?.message || "Upload failed");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function onDelete(name: string) {
    if (!confirm("Delete this file?")) return;
    try {
      const r = await fetch(`/api/account/prescriptions/${encodeURIComponent(name)}`, {
        method: "DELETE",
      });
      if (!r.ok) throw new Error("Delete failed");
      setItems((list) => list.filter((i) => i.name !== name));
      if (viewer?.name === name) setViewer(null);
    } catch (e: any) {
      setErr(e?.message || "Delete failed");
    }
  }

  const hasItems = useMemo(() => items.length > 0, [items]);

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Prescriptions</h1>

      {/* Drop zone */}
      <div
        className={[
          "rounded-2xl border bg-white p-4 md:p-6 transition",
          dragOver ? "ring-2 ring-emerald-500 border-emerald-500" : "",
        ].join(" ")}
      >
        <div
          className={[
            "relative grid place-items-center rounded-xl border-2 border-dashed px-4 md:px-8",
            "bg-slate-50/60",
            dragOver ? "border-emerald-500 bg-emerald-50/50" : "border-slate-300",
            "min-h-[180px] md:min-h-[220px]",
          ].join(" ")}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            if (busy) return;
            const dt = e.dataTransfer;
            if (dt?.files?.length) onFilesSelected(dt.files);
          }}
          onClick={() => !busy && inputRef.current?.click()}
          role="button"
          aria-label="Upload prescriptions"
        >
          <div className="text-center">
            <svg
              viewBox="0 0 24 24"
              className="mx-auto mb-3 h-10 w-10 opacity-80"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M12 16V4m0 0-3.5 3.5M12 4l3.5 3.5" />
              <path d="M4 16.5v2A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5v-2" />
            </svg>
            <div className="text-sm font-medium">
              {busy ? "Uploading…" : "Drag & drop prescription files here"}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              JPG / PNG / PDF • up to 10&nbsp;MB each
            </div>
            <button
              type="button"
              disabled={busy}
              className="mt-3 inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-white disabled:opacity-60"
              onClick={(e) => {
                e.stopPropagation();
                inputRef.current?.click();
              }}
            >
              Choose files
            </button>
          </div>

          {/* Hidden file input */}
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,application/pdf"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && onFilesSelected(e.target.files)}
            disabled={busy}
          />
        </div>

        {err && (
          <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {err}
          </div>
        )}
      </div>

      {/* Items list */}
      <div className="rounded-2xl border bg-white p-2 md:p-4">
        {loading ? (
          <div className="text-sm text-slate-600">Loading…</div>
        ) : !hasItems ? (
          <div className="text-sm text-slate-600">No prescriptions yet.</div>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {items.map((it) => (
              <li key={it.name} className="rounded-xl border p-3 flex items-center gap-3">
                <PreviewThumb item={it} onOpen={() => setViewer(it)} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium" title={decodeURIComponent(it.name)}>
                    {decodeURIComponent(it.name)}
                  </div>
                  <div className="text-xs text-slate-600">
                    {formatBytes(it.size)}
                    {it.created_at ? ` • ${new Date(it.created_at).toLocaleDateString()}` : ""}
                  </div>
                  <div className="mt-1 flex flex-wrap gap-3 text-xs">
                    <button onClick={() => setViewer(it)} className="text-blue-700 hover:underline">
                      View
                    </button>
                    <a href={it.url} download className="text-slate-700 hover:underline">
                      Download
                    </a>
                    <button onClick={() => onDelete(it.name)} className="text-red-600 hover:underline">
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Viewer modal */}
      {viewer && (
        <div className="fixed inset-0 z-[80]">
          <div className="absolute inset-0 bg-black/60" onClick={() => setViewer(null)} />
          <div className="absolute inset-4 md:inset-10 rounded-2xl bg-white shadow-xl overflow-hidden flex flex-col">
            <div className="flex items-center justify-between border-b px-4 py-2">
              <div className="min-w-0 pr-3 text-sm font-medium truncate">
                {decodeURIComponent(viewer.name)}
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={viewer.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs rounded-lg border px-2 py-1 hover:bg-gray-50"
                >
                  Open in new tab
                </a>
                <button
                  className="text-xs rounded-lg border px-2 py-1 hover:bg-gray-50"
                  onClick={() => setViewer(null)}
                >
                  Close
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-slate-50 grid place-items-center p-2">
              {viewer.type === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={viewer.url} alt="" className="max-h-full max-w-full object-contain" />
              ) : (
                <iframe src={viewer.url} title="Prescription PDF" className="h-full w-full bg-white" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PreviewThumb({ item, onOpen }: { item: Item; onOpen: () => void }) {
  if (item.type === "image") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={item.url}
        alt=""
        className="h-16 w-16 rounded object-cover ring-1 ring-slate-200 cursor-zoom-in"
        onClick={onOpen}
      />
    );
  }
  // PDF => real thumbnail
  return (
    <button type="button" onClick={onOpen} title="View PDF">
      <PdfThumb src={item.url} />
    </button>
  );
}

function formatBytes(n: number) {
  if (!Number.isFinite(n)) return "";
  if (n < 1024) return `${n} B`;
  const kb = n / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}
