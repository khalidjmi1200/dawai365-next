"use client";

import { useEffect, useState } from "react";

type PdfThumbProps = {
  src: string;
  className?: string; // should include fixed h/w
  scale?: number;
};

export default function PdfThumb({
  src,
  className = "block h-16 w-16 rounded object-cover ring-1 ring-slate-200 cursor-zoom-in",
  scale = 0.6,
}: PdfThumbProps) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const pdfjs: any = await import("pdfjs-dist");
        // Use the ESM worker (.mjs)
        pdfjs.GlobalWorkerOptions.workerSrc =
          `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

        const loadingTask = pdfjs.getDocument(src);
        const pdf = await loadingTask.promise;
        const page = await pdf.getPage(1);

        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d")!;
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);

        await page.render({ canvasContext: ctx, viewport }).promise;
        if (!cancelled) setDataUrl(canvas.toDataURL("image/png"));
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => { cancelled = true; };
  }, [src, scale]);

  if (dataUrl) return <img src={dataUrl} alt="" className={className} />;
  return (
    <span
      className={`grid place-items-center ${className}`}
      title={failed ? "Open PDF" : "Rendering…"}
    >
      {failed ? "PDF" : "…"}
    </span>
  );
}
