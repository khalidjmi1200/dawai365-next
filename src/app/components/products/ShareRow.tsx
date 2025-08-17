"use client";

import { useState } from "react";
import { Share2, Link as LinkIcon } from "lucide-react";

export default function ShareRow({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const href = typeof window !== "undefined" ? window.location.href : "";

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title, url: href });
      } else {
        await navigator.clipboard.writeText(href);
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      }
    } catch {
      /* noop */
    }
  }

  async function copy() {
    if (!href) return;
    await navigator.clipboard.writeText(href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  return (
    <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
      <button
        onClick={share}
        className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 hover:bg-slate-50"
      >
        <Share2 className="h-4 w-4" />
        Share
      </button>
      <button
        onClick={copy}
        className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 hover:bg-slate-50"
      >
        <LinkIcon className="h-4 w-4" />
        {copied ? "Copied!" : "Copy link"}
      </button>
    </div>
  );
}
