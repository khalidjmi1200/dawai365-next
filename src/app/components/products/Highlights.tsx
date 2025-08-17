"use client";
import { CheckCircle2, ShieldCheck, Zap, Pill } from "lucide-react";

type Props = { items: string[]; className?: string };

const icons = [Zap, ShieldCheck, Pill, CheckCircle2];

export default function Highlights({ items, className }: Props) {
  if (!items?.length) return null;
  return (
    <div className={["grid gap-2 sm:grid-cols-2", className].join(" ")}>
      {items.slice(0, 6).map((text, i) => {
        const Icon = icons[i % icons.length];
        return (
          <div
            key={i}
            className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
          >
            <Icon className="mt-0.5 h-4 w-4 text-emerald-600" />
            <p className="text-sm font-medium text-slate-800">{text}</p>
          </div>
        );
      })}
    </div>
  );
}
