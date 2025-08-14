import { Star } from "lucide-react";

export default function Stars({
  value = 4.6,
  count = 35,
  size = 16,
}: { value?: number; count?: number; size?: number }) {
  const full = Math.round(value); // simple fill (no halves for now)
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className="text-amber-500"
          style={{ width: size, height: size }}
          strokeWidth={1.5}
          fill={i < full ? "currentColor" : "none"}
        />
      ))}
      <span className="ml-1 text-xs text-gray-500">({count})</span>
    </div>
  );
}
