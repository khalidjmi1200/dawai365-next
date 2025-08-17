"use client";

import * as React from "react";
import { Search, Check } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type Area = {
  name: string;
  distance_km?: number | null;
  office_type?: string | null;
  enabled?: boolean | null;
  inside_radius?: boolean | null;
};

function etaByDistance(d?: number | null): string | undefined {
  if (d == null) return undefined;
  if (d < 2) return "1–2h";
  if (d <= 3) return "2–4h";
  if (d <= 5) return "4–6h";
  return undefined;
}

export default function AreaPickerDialog({
  open,
  onOpenChange,
  current,
  inside,
  onSelect,
  title = "Select delivery area",
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  current?: string;
  inside: Area[];
  onSelect: (name: string) => void;
  title?: string;
}) {
  const [q, setQ] = React.useState("");

  const norm = (s: string) => s.toLowerCase().trim();
  const list = inside
    .filter((a) => a.enabled !== false && a.inside_radius !== false)
    .filter((a) => (q ? norm(a.name).includes(norm(q)) : true))
    .sort((a, b) => a.name.localeCompare(b.name));

  function Row({ a }: { a: Area }) {
    const selected = current && a.name.toLowerCase() === current.toLowerCase();
    const eta = etaByDistance(a.distance_km);

    return (
      <button
        onClick={() => {
          onSelect(a.name);
          onOpenChange(false);
        }}
        className={cn(
          "w-full text-left px-3 py-2 rounded-lg border flex items-center justify-between gap-2",
          selected ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white hover:bg-slate-50"
        )}
      >
        <div className="flex items-center gap-2">
          {selected ? <Check className="h-4 w-4 text-white" /> : <span className="h-2 w-2 rounded-full bg-emerald-500" />}
          <div className="flex flex-col">
            <span className={cn("text-sm font-medium", selected && "text-white")}>{a.name}</span>
            <div className={cn("text-xs", selected ? "text-white/80" : "text-slate-500")}>
              {/* No distance number, just ETA if we have it */}
              {eta ?? "Inside radius"}
              {a.office_type && <span> · {a.office_type}</span>}
            </div>
          </div>
        </div>
      </button>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <div className="relative mb-2">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search area…" className="pl-8" />
        </div>

        <div className="space-y-3 max-h-[60vh] overflow-auto">
          <Section title="Nearby areas" emptyText="No nearby areas">
            {list.map((a) => (
              <Row key={a.name} a={a} />
            ))}
          </Section>
          {/* No Unavailable / Pending sections at all */}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Section({
  title,
  children,
  emptyText,
}: {
  title: string;
  children: React.ReactNode;
  emptyText?: string;
}) {
  const has = React.Children.count(children) > 0;
  return (
    <div className="space-y-2">
      <div className="text-xs font-medium text-slate-500">{title}</div>
      {has ? <div className="grid gap-2">{children}</div> : <div className="text-xs text-slate-400">{emptyText}</div>}
    </div>
  );
}
