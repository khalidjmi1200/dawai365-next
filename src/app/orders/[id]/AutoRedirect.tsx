"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AutoRedirect({
  to = "/",
  seconds = 8,
}: {
  to?: string;
  seconds?: number;
}) {
  const router = useRouter();
  const [remain, setRemain] = useState(Math.max(1, seconds));
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    if (stopped) return;
    const t = setInterval(() => {
      setRemain((s) => {
        if (s <= 1) {
          clearInterval(t);
          router.replace(to);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [stopped, to, router]);

  return (
    <div className="rounded-xl border p-3 bg-emerald-50 text-emerald-900 flex items-center justify-between gap-3">
      <div className="text-sm">
        <strong>Order placed!</strong> Redirecting in {remain}s…
      </div>
      <div className="flex gap-2">
        <button
          className="rounded-lg border border-emerald-200 px-2 py-1 text-xs font-semibold hover:bg-emerald-100"
          onClick={() => setStopped(true)}
        >
          Stay here
        </button>
        <button
          className="rounded-lg bg-emerald-600 text-white px-2 py-1 text-xs font-semibold hover:bg-emerald-700"
          onClick={() => router.replace(to)}
        >
          Go now
        </button>
      </div>
    </div>
  );
}
