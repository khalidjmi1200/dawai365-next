#!/usr/bin/env bash
set -euo pipefail

# Root (adjust if you keep "app" elsewhere)
APP="src/app"

echo ">> Creating common SimplePage component"
mkdir -p "$APP/components/common"
cat > "$APP/components/common/SimplePage.tsx" <<'TSX'
export default function SimplePage({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <main className="container mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold mb-4">{title}</h1>
      <div className="text-slate-700">{children ?? "Content coming soon."}</div>
    </main>
  );
}
TSX

echo ">> Creating shared FAQ content"
mkdir -p "$APP/content"
cat > "$APP/content/faq.ts" <<'TS'
export type FaqItem = { q: string; a: string };
export const FAQ_ITEMS: FaqItem[] = [
  {
    q: "Do I need a prescription for all medicines?",
    a: "Only RX-tagged items require a valid prescription.",
  },
  {
    q: "How do I upload a prescription?",
    a: "Go to Account → Prescriptions or use the Upload RX button on the home page.",
  },
  {
    q: "What areas do you deliver to?",
    a: "Use the Check delivery ETA button to validate your pincode.",
  },
  {
    q: "What is your return policy?",
    a: "See our Returns policy page for eligibility and steps.",
  },
];
TS

echo ">> Making Home FAQ block consume the shared FAQ content (idempotent overwrite)"
mkdir -p "$APP/components/layout/Home"
cat > "$APP/components/layout/Home/FaqBlock.tsx" <<'TSX'
"use client";

import { useState } from "react";
import { FAQ_ITEMS } from "@/app/content/faq";

export default function FaqBlock() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="bg-white">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="rounded-2xl border p-4 sm:p-6">
          <h2 className="text-lg md:text-xl font-bold mb-3">Frequently asked questions</h2>
          <div className="divide-y">
            {FAQ_ITEMS.map((f, i) => (
              <button
                key={f.q}
                className="w-full text-left py-3 focus:outline-none"
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
              >
                <div className="font-semibold">{f.q}</div>
                {open === i && <div className="text-sm text-slate-700 mt-1">{f.a}</div>}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
TSX

echo ">> Creating placeholder pages"
declare -a PAGES=(
  "pincode|Check Delivery ETA"
  "faq|FAQ"
  "contact|Contact"
  "about|About"
  "careers|Careers"
  "blog|Blog"
  "deals|Deals"
  "brands|Brands"
  "categories|Categories"
  "best-sellers|Best Sellers"
  "new|New Arrivals"
  "policies/terms|Terms & Conditions"
  "policies/privacy|Privacy Policy"
  "policies/shipping|Shipping Policy"
  "policies/returns|Returns Policy"
  "search|Search"
  "account/prescriptions|My Prescriptions"
)

for item in "${PAGES[@]}"; do
  PATH_PART="${item%%|*}"
  TITLE_PART="${item#*|}"
  DIR="$APP/$PATH_PART"
  FILE="$DIR/page.tsx"
  mkdir -p "$DIR"

  # Special handling for /faq to keep it exactly in sync with shared content
  if [[ "$PATH_PART" == "faq" ]]; then
    cat > "$FILE" <<TSX
import type { Metadata } from "next";
import { FAQ_ITEMS } from "@/app/content/faq";

export const metadata: Metadata = { title: "${TITLE_PART}" };

export default function Page() {
  return (
    <main className="container mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold mb-4">${TITLE_PART}</h1>
      <div className="rounded-2xl border p-4 sm:p-6">
        <div className="divide-y">
          {FAQ_ITEMS.map((f, i) => (
            <details key={f.q} className="py-3 group" open={i === 0}>
              <summary className="cursor-pointer font-semibold list-none">
                {f.q}
              </summary>
              <div className="text-sm text-slate-700 mt-1">{f.a}</div>
            </details>
          ))}
        </div>
      </div>
    </main>
  );
}
TSX
  else
    cat > "$FILE" <<TSX
import type { Metadata } from "next";
import SimplePage from "@/app/components/common/SimplePage";

export const metadata: Metadata = { title: "${TITLE_PART}" };

export default function Page() {
  return <SimplePage title="${TITLE_PART}" />;
}
TSX
  fi

  echo "   - created $FILE"
done

echo ">> Done. Pages and shared FAQ content scaffolded."
