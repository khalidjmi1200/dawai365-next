// "use client";

// import Image from "next/image";
// import { useMemo, useRef, useState } from "react";

// type Img = { url: string; alt?: string | null };

// type Props = {
//   images: Img[];
//   /** height ratio for the main image area */
//   aspect?: "square" | "4/3" | "3/2";
// };

// const aspectMap = {
//   square: "aspect-square",
//   "4/3": "aspect-[4/3]",
//   "3/2": "aspect-[3/2]",
// } as const;

// export default function ProductGallery({ images, aspect = "4/3" }: Props) {
//   const safeImages = useMemo<Img[]>(
//     () => (images?.length ? images : [{ url: "/placeholder.svg", alt: "Product" }]),
//     [images]
//   );
//   const [idx, setIdx] = useState(0);
//   const current = safeImages[Math.min(idx, safeImages.length - 1)];

//   // magnifier
//   const wrapRef = useRef<HTMLDivElement>(null);
//   const [mag, setMag] = useState<{ x: number; y: number } | null>(null);

//   function onMove(e: React.MouseEvent) {
//     const box = wrapRef.current?.getBoundingClientRect();
//     if (!box) return;
//     const x = ((e.clientX - box.left) / box.width) * 100;
//     const y = ((e.clientY - box.top) / box.height) * 100;
//     setMag({ x, y });
//   }

//   return (
//     <div className="w-full">
//       {/* MAIN IMAGE */}
//       <div
//         ref={wrapRef}
//         onMouseMove={onMove}
//         onMouseLeave={() => setMag(null)}
//         className={`relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-white ${aspectMap[aspect]}`}
//       >
//         <Image
//           src={current.url}
//           alt={current.alt ?? ""}
//           fill
//           className="object-contain transition-transform duration-300 will-change-transform group-hover:scale-105"
//           sizes="(max-width: 768px) 100vw, 50vw"
//           priority
//         />

//         {/* Simple magnifier window */}
//         {mag && (
//           <div
//             className="pointer-events-none absolute right-3 top-3 h-40 w-40 rounded-lg border border-slate-300 shadow-sm"
//             style={{
//               backgroundImage: `url(${current.url})`,
//               backgroundRepeat: "no-repeat",
//               backgroundSize: "200% 200%",
//               backgroundPosition: `${mag.x}% ${mag.y}%`,
//             }}
//           />
//         )}
//       </div>

//       {/* THUMBNAILS */}
//       {safeImages.length > 1 && (
//         <div className="mt-3 grid grid-cols-5 gap-2">
//           {safeImages.map((im, i) => {
//             const active = i === idx;
//             return (
//               <button
//                 key={`${im.url}-${i}`}
//                 className={`relative aspect-square overflow-hidden rounded-xl border ${
//                   active ? "border-emerald-500 ring-2 ring-emerald-200" : "border-slate-200"
//                 }`}
//                 onClick={() => setIdx(i)}
//                 aria-label={`Image ${i + 1}`}
//               >
//                 <Image
//                   src={im.url}
//                   alt={im.alt ?? ""}
//                   fill
//                   className="object-cover"
//                   sizes="(max-width: 768px) 20vw, 10vw"
//                 />
//               </button>
//             );
//           })}
//         </div>
//       )}
//     </div>
//   );
// }
