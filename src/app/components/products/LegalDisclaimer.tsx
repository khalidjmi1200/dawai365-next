// src/app/components/products/LegalDisclaimer.tsx
"use client";
export default function LegalDisclaimer({ text }: { text?: string | null }) {
  const copy = text?.trim() || "The contents of this website are for informational purposes only and not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of a physician or qualified health provider with questions about a medical condition.";
  return (
    <div className="rounded-2xl border bg-white p-4 sm:p-5 shadow-sm">
      <h3 className="text-sm font-semibold mb-2">Disclaimer</h3>
      <p className="text-sm text-slate-700">{copy}</p>
    </div>
  );
}
