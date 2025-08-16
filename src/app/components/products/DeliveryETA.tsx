"use client";
import { useEffect, useMemo, useState } from "react";
import { Truck } from "lucide-react";

export default function DeliveryETA({
  cutoffHourLocal = 17, // deliver-today cutoff (5 PM local)
}: { cutoffHourLocal?: number }) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const { msg, urgent } = useMemo(() => {
    const d = new Date(now);
    const cutoff = new Date(d);
    cutoff.setHours(cutoffHourLocal, 0, 0, 0);

    if (d < cutoff) {
      const ms = cutoff.getTime() - d.getTime();
      const h = Math.floor(ms / 36e5);
      const m = Math.floor((ms % 36e5) / 60000);
      const s = Math.floor((ms % 60000) / 1000);
      return { msg: `Order in ${h.toString().padStart(2,"0")}:${m.toString().padStart(2,"0")}:${s.toString().padStart(2,"0")} for same-day delivery`, urgent: ms < 30 * 60 * 1000 };
    }
    return { msg: "Order now for delivery tomorrow", urgent: false };
  }, [now, cutoffHourLocal]);

  return (
    <div className={`inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
      urgent ? "bg-amber-50 text-amber-800 border border-amber-200"
            : "bg-slate-50 text-slate-700 border border-slate-200"
    }`}>
      <Truck className="h-3.5 w-3.5" />
      {msg}
    </div>
  );
}
