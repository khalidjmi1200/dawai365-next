"use client";

import { useMemo, useState } from "react";
import { Loader2, MapPin, Navigation } from "lucide-react";
import AreaPickerDialog, { Area } from "./AreaPickerDialog";

type ApiDetails = {
  recommended_office?: { name: string; distance_km?: number | null; inside_radius?: boolean | null } | null;
  chosen_office?: { name: string; distance_km?: number | null; inside_radius?: boolean | null } | null;
  alternates_inside?: { name: string; distance_km?: number | null; office_type?: string | null }[];
  alternates_outside?: { name: string; distance_km?: number | null; office_type?: string | null; enabled?: boolean }[];
  zone?: { cod_allowed?: boolean };
  reason?: string | null;
  reason_code?: string;
};

type Groups = { inside: Area[]; outside: Area[] };

type CheckReturn = {
  ok: boolean;
  etaText?: string;
  code?: string;
  message?: string;
  details?: ApiDetails;
  groups?: Groups;
};

function etaByDistance(d?: number | null): string | undefined {
  if (d == null) return undefined;
  if (d < 2) return "1–2h";
  if (d <= 3) return "2–4h";
  if (d <= 5) return "4–6h";
  return undefined; // outside our buckets; we hide it
}

export default function PincodeCheck({
  onCheck,
  maxInline = 5, // show 5 nearby chips inline
}: {
  onCheck?: (pin: string, office?: string) => Promise<CheckReturn>;
  maxInline?: number;
}) {
  const [pin, setPin] = useState("");
  const [office, setOffice] = useState<string | undefined>(undefined);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CheckReturn | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [openPicker, setOpenPicker] = useState(false);

  const pinValid = /^\d{6}$/.test(pin);

  async function defaultCheck(pincode: string, officeName?: string): Promise<CheckReturn> {
    const res = await fetch("/api/pincode/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ pincode, office: officeName }),
      cache: "no-store",
    });
    const data = await res.json();

    const groups: Groups | undefined = data.groups
      ? {
          inside: (data.groups.inside ?? []) as Area[],
          outside: (data.groups.outside ?? []) as Area[],
        }
      : {
          inside: ((data.details?.alternates_inside ?? []) as Area[]).map((a: any) => ({
            ...a,
            inside_radius: true,
          })),
          outside: [], // we’re hiding these entirely anyway
        };

    return {
      ok: !!data.ok,
      etaText: data.etaText as string | undefined,
      code: data.code,
      message: data.message,
      details: data.details as ApiDetails | undefined,
      groups,
    };
  }

  async function handleCheck(o?: string) {
    setError(null);
    if (!pinValid) {
      setResult(null);
      setError("Please enter a valid 6-digit pincode");
      return;
    }
    setLoading(true);
    try {
      const call = onCheck ?? defaultCheck;
      const chosen = o ?? office;
      const r = await call(pin, chosen);
      setResult(r);
      if (chosen) setOffice(chosen);
    } catch (e: any) {
      setResult(null);
      setError(e?.message ?? "Failed to check pincode");
    } finally {
      setLoading(false);
    }
  }

  const statusText = useMemo(() => {
    if (!result) return null;
    const chosen = result.details?.chosen_office;
    const etaFromDistance = etaByDistance(chosen?.distance_km ?? null);
    if (result.ok) {
      const chosenName = chosen?.name ?? office ?? "selected area";
      // Sanitize user input to prevent XSS
      const sanitizedName = chosenName.replace(/[<>"'&]/g, '');
      const sanitizedEta = (etaFromDistance ?? result.etaText ?? "—").replace(/[<>"'&]/g, '');
      return `Delivering to ${sanitizedName} — ETA ${sanitizedEta}`;
    }
    const reason = result.message || reasonLabel(result.details?.reason_code);
    return reason ?? "Not deliverable";
  }, [result, office]);

  // Only show INSIDE areas; hide disabled & all outside
  const inside = ((result?.groups?.inside ?? []) as Area[]).filter(
    (a) => a.enabled !== false && a.inside_radius !== false
  );

  const recommended = result?.details?.recommended_office ?? null;
  const codAllowed = !!result?.details?.zone?.cod_allowed;

  const inlineInside = inside.slice(0, maxInline);
  const remainingInside = Math.max(0, inside.length - inlineInside.length);

  function onPickArea(name: string) {
    setOpenPicker(false);
    handleCheck(name);
  }

  return (
    <div className="flex flex-col gap-2">
      {/* Input row */}
      <div className="flex items-center gap-2">
        <div className="relative">
          <MapPin className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="Enter pincode"
            className={`pl-8 pr-2 h-9 w-36 rounded-lg border text-sm ${pinValid ? "border-slate-300" : "border-rose-300"}`}
            value={pin}
            onChange={(e) => {
              const next = e.target.value.replace(/\D+/g, "").slice(0, 6);
              setPin(next);
              setResult(null);
              setError(null);
            }}
            onKeyDown={(e) => e.key === "Enter" && handleCheck()}
          />
        </div>

        <button
          onClick={() => handleCheck()}
          className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium hover:bg-slate-50 disabled:opacity-60"
          disabled={loading || !pinValid}
          aria-disabled={loading || !pinValid}
        >
          {loading ? (
            <span className="inline-flex items-center gap-1">
              <Loader2 className="h-4 w-4 animate-spin" /> Checking…
            </span>
          ) : (
            "Check"
          )}
        </button>

        {result && (
          <span
            className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${
              result.ok ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-rose-50 text-rose-700 border border-rose-200"
            }`}
            title={result.message ?? undefined}
          >
            {result.ok ? "Available" : "Not deliverable"}
          </span>
        )}
      </div>

      {/* Secondary line */}
      {(statusText || error) && (
        <div className="text-xs text-slate-600 flex items-center gap-2 flex-wrap">
          {error ? <span className="text-rose-700">{error}</span> : <span>{statusText}</span>}
          {result?.ok && (
            <button
              className="underline underline-offset-2 text-slate-600 hover:text-slate-900"
              onClick={() => setOpenPicker(true)}
            >
              Change
            </button>
          )}
          {result?.ok && codAllowed && <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5">COD available</span>}
        </div>
      )}

      {/* Nearby chips (inside radius only) */}
      {pinValid && inside.length > 0 && (
        <div className="flex items-center gap-1 flex-wrap">
          <span className="text-xs text-slate-500">Nearby areas:</span>
          {inlineInside.map((a) => {
            const eta = etaByDistance(a.distance_km);
            return (
              <button
                key={a.name}
                className={`text-xs rounded-full border px-2 py-1 transition ${
                  office === a.name ? "bg-slate-900 text-white border-slate-900" : "bg-white hover:bg-slate-50 border-slate-300"
                }`}
                onClick={() => onPickArea(a.name)}
                title={eta ? `ETA ${eta}` : undefined}
              >
                {a.name}
                {eta && <span className="opacity-60"> · {eta}</span>}
              </button>
            );
          })}
          {remainingInside > 0 && (
            <button
              onClick={() => setOpenPicker(true)}
              className="text-xs rounded-full border px-2 py-1 bg-white hover:bg-slate-50 border-slate-300"
              title="Show more areas"
            >
              +{remainingInside} more
            </button>
          )}
        </div>
      )}

      {/* Suggest when not deliverable */}
      {!result?.ok && recommended && (
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <Navigation className="h-3.5 w-3.5 opacity-60" />
          <span>
            Nearest option:&nbsp;
            <button className="underline underline-offset-2" onClick={() => onPickArea(recommended.name)}>
              {recommended.name}
            </button>
          </span>
        </div>
      )}

      {/* Picker dialog: only INSIDE areas; no unavailable/outside at all */}
      <AreaPickerDialog
        open={openPicker}
        onOpenChange={setOpenPicker}
        current={result?.details?.chosen_office?.name ?? office}
        inside={inside.map((a) => ({ ...a, inside_radius: true }))}
        onSelect={onPickArea}
      />
    </div>
  );
}

function reasonLabel(code?: string) {
  switch (code) {
    case "PINCODE_DISABLED":
      return "This pincode is currently disabled";
    case "NO_AREAS":
      return "No areas found for this pincode";
    case "AREA_DISABLED":
      return "Selected area is disabled";
    case "AREA_OUTSIDE_RADIUS":
      return "Selected area is outside delivery radius";
    case "INVALID_PINCODE":
      return "Enter a valid 6-digit pincode";
    default:
      return "Not deliverable";
  }
}
