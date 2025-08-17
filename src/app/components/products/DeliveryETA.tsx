// src/app/components/products/DeliveryETA.tsx
"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Truck } from "lucide-react";

export default function DeliveryETA({
  cutoffHourLocal = 17, // deliver-today cutoff (5 PM local)
}: { cutoffHourLocal?: number }) {
  const [now, setNow] = useState(new Date());
  const [minWidthPx, setMinWidthPx] = useState<number | undefined>(undefined);

  // Refs for measuring the widest possible labels (once on mount)
  const measureRef = useRef<HTMLDivElement>(null);
  const sameDayRef = useRef<HTMLSpanElement>(null);
  const tomorrowRef = useRef<HTMLSpanElement>(null);

  // Tick every second – but we’ll keep the container width fixed.
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Compute countdown message parts
  const { isSameDay, hh, mm, ss } = useMemo(() => {
    const d = new Date(now);
    const cutoff = new Date(d);
    cutoff.setHours(cutoffHourLocal, 0, 0, 0);

    if (d < cutoff) {
      const ms = cutoff.getTime() - d.getTime();
      const h = Math.floor(ms / 36e5);
      const m = Math.floor((ms % 36e5) / 60000);
      const s = Math.floor((ms % 60000) / 1000);
      return {
        isSameDay: true,
        hh: String(h).padStart(2, "0"),
        mm: String(m).padStart(2, "0"),
        ss: String(s).padStart(2, "0"),
      };
    }
    return { isSameDay: false, hh: "00", mm: "00", ss: "00" };
  }, [now, cutoffHourLocal]);

  const urgent = useMemo(() => {
    // Urgent only matters for same-day (within 30m)
    if (!isSameDay) return false;
    const d = new Date(now);
    const cutoff = new Date(d);
    cutoff.setHours(cutoffHourLocal, 0, 0, 0);
    const ms = cutoff.getTime() - d.getTime();
    return ms < 30 * 60 * 1000;
  }, [now, cutoffHourLocal, isSameDay]);

  // Measure widest label once to prevent layout shift (no flicker)
  useLayoutEffect(() => {
    if (!measureRef.current) return;
    const sameW = sameDayRef.current?.getBoundingClientRect().width ?? 0;
    const tomoW = tomorrowRef.current?.getBoundingClientRect().width ?? 0;
    const widest = Math.max(sameW, tomoW);
    setMinWidthPx(Math.ceil(widest)); // whole pixels
  }, []);

  return (
    <>
      {/* Hidden measurer to lock a stable min-width */}
      <div
        ref={measureRef}
        className="absolute -z-10 h-0 overflow-hidden whitespace-nowrap"
        aria-hidden
      >
        {/* Use a fixed 00:00:00 timer in the sample to capture widest digit widths (tabular digits) */}
        <span ref={sameDayRef} className="inline-flex items-center gap-2 text-xs font-medium">
          <Truck className="h-3.5 w-3.5" />
          <span>
            Order in{" "}
            <span className="font-mono tabular-nums">00:00:00</span>{" "}
            for same-day delivery
          </span>
        </span>
        <span ref={tomorrowRef} className="inline-flex items-center gap-2 text-xs font-medium">
          <Truck className="h-3.5 w-3.5" />
          <span>Order now for delivery tomorrow</span>
        </span>
      </div>

      {/* Live chip (width locked with minWidth) */}
      <div
        className={[
          "inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium border",
          urgent
            ? "bg-amber-50 text-amber-800 border-amber-200"
            : "bg-slate-50 text-slate-700 border-slate-200",
        ].join(" ")}
        style={minWidthPx ? { minWidth: minWidthPx } : undefined}
      >
        <Truck className="h-3.5 w-3.5" />
        {isSameDay ? (
          <>
            <span>Order in{" "}
              <span className="font-mono tabular-nums">{hh}:{mm}:{ss}</span>{" "}
              for same-day delivery
            </span>
          </>
        ) : (
          <span>Order now for delivery tomorrow</span>
        )}
      </div>
    </>
  );
}
