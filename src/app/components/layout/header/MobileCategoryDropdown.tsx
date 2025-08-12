"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { useCategories } from "../../../contexts/categories-context";

export default function MobileCategoryDropdown({
    open,
    onClose,
}: { open: boolean; onClose: () => void }) {
    const { parents } = useCategories();
    const [activeId, setActiveId] = useState<string | null>(null);
    const panelRef = useRef<HTMLDivElement | null>(null);

    // default expand first cat when opened
    useEffect(() => {
        if (open && !activeId && parents.length) setActiveId(parents[0].id);
    }, [open, activeId, parents]);

    // outside-click to close
    // useEffect(() => {
    //     if (!open) return;
    //     const onDocClick = (e: MouseEvent) => {
    //         const t = e.target as Node;
    //         if (panelRef.current && !panelRef.current.contains(t)) onClose();
    //     };
    //     document.addEventListener("mousedown", onDocClick);
    //     return () => document.removeEventListener("mousedown", onDocClick);
    // }, [open, onClose]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, onClose]);
    if (!open) return null;

    return (
        // IMPORTANT: this is positioned under the CategoryBar (top-full)
        <div
            ref={panelRef}
            className="
        absolute left-0 right-0 top-full z-[70]
        rounded-b-2xl border-x border-b bg-white shadow-2xl
        max-h-[70vh] overflow-y-auto
      "
        >
            {/* header row inside panel */}
            <div className="sticky top-0 z-10 flex items-center justify-between bg-white/95 backdrop-blur border-b px-4 py-2">
                <div className="text-sm font-semibold">Categories</div>
                <button
                    onClick={onClose}
                    className="inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-sm hover:bg-gray-50"
                >
                    <X className="h-4 w-4" />
                    Close
                </button>
            </div>

            <ul className="p-3 space-y-2">
                {parents.map((c) => {
                    const openRow = activeId === c.id;
                    const children = (c.category_children ?? []) as Array<{
                        id: string; name: string; handle?: string;
                    }>;
                    const catUrl = `/category/${c.handle || c.id}`;
                    return (
                        <li key={c.id} className="rounded-xl border bg-white">
                            {/* row head */}
                            <button
                                type="button"
                                aria-expanded={openRow}
                                onClick={() => setActiveId((id) => (id === c.id ? null : c.id))}
                                className="w-full flex items-center justify-between gap-3 px-4 py-3"
                            >
                                <span className="text-[15px] font-semibold text-slate-900 truncate">
                                    {c.name}
                                </span>
                                <div className="flex items-center gap-2 shrink-0">
                                    <Link
                                        href={catUrl}
                                        className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[12px] font-medium text-emerald-700 hover:bg-emerald-100"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        View all
                                    </Link>
                                    <ChevronDown
                                        className={`h-4 w-4 text-slate-500 transition-transform ${openRow ? "rotate-180" : ""}`}
                                    />
                                </div>
                            </button>

                            {/* sub-cats */}
                            <div
                                className={`
                  grid transition-[grid-template-rows,opacity] duration-200 ease-out
                  ${openRow ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}
                `}
                            >
                                <div className="overflow-hidden">
                                    {children.length ? (
                                        <div className="px-3 pb-3">
                                            <div className="flex flex-wrap gap-2">
                                                {children.map((s) => (
                                                    <Link
                                                        key={s.id}
                                                        href={`/category/${s.handle || s.id}`}
                                                        className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1.5 text-[12px] text-slate-800 hover:bg-slate-200"
                                                        onClick={onClose}
                                                    >
                                                        {s.name}
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="px-4 pb-3 text-xs text-slate-500">No sub-categories yet.</div>
                                    )}
                                </div>
                            </div>
                        </li>
                    );
                })}
            </ul>

            {/* tip */}
            <div className="px-4 pb-3">
                <div className="rounded-xl bg-slate-50 px-3 py-2 text-[12px] text-slate-600">
                    Tip: Tap a category to reveal sub-categories, or use “View all”.
                </div>
            </div>
        </div>
    );
}
