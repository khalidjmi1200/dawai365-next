"use client";
import Image from "next/image";
import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { formatMoney } from "@/lib/money";

type Item = {
  id: string;
  title: string;
  priceMajor: number;
  currency: string;
  image: string;
  checked?: boolean;
};

export default function FbtMini({
  base,
  extras,
  onAddBundle,
}: {
  base: Item;                 // the current PDP
  extras: Item[];             // 1–3 suggested items
  onAddBundle: (ids: string[]) => Promise<void> | void;
}) {
  const [checked, setChecked] = useState<Record<string, boolean>>(
    Object.fromEntries(extras.map(x => [x.id, !!x.checked]))
  );

  const { total, ids } = useMemo(() => {
    const chosen = extras.filter(x => checked[x.id]);
    const sum = base.priceMajor + chosen.reduce((a, b) => a + b.priceMajor, 0);
    const ids = [base.id, ...chosen.map(x => x.id)];
    return { total: sum, ids };
  }, [checked, base, extras]);

  return (
    <div className="rounded-xl border p-3">
      <div className="mb-2 text-sm font-semibold">Frequently bought together</div>

      <div className="flex flex-wrap items-center gap-3">
        {/* base */}
        <Card img={base.image} title={base.title} price={formatMoney(base.priceMajor, base.currency)} />

        <Plus className="h-4 w-4 text-slate-400" />

        {/* extras */}
        {extras.map(x => (
          <label key={x.id} className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              className="h-4 w-4 accent-emerald-600"
              checked={!!checked[x.id]}
              onChange={() => setChecked(c => ({ ...c, [x.id]: !c[x.id] }))}
            />
            <Card img={x.image} title={x.title} price={formatMoney(x.priceMajor, x.currency)} />
          </label>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="text-sm">
          Bundle total: <span className="font-semibold">{formatMoney(total, base.currency)}</span>
        </div>
        <button
          onClick={() => onAddBundle(ids)}
          className="inline-flex h-10 items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Add bundle
        </button>
      </div>
    </div>
  );
}

function Card({ img, title, price }: { img: string; title: string; price: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border px-2 py-1.5">
      <div className="relative h-10 w-10 overflow-hidden rounded">
        <Image src={img || "/placeholder.svg"} alt="" fill className="object-cover" />
      </div>
      <div className="min-w-0">
        <div className="truncate text-xs font-medium">{title}</div>
        <div className="text-xs text-slate-600">{price}</div>
      </div>
    </div>
  );
}
