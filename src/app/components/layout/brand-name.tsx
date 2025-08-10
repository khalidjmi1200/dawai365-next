export default function BrandName({ name }: { name: string }) {
  const m = name.match(/^(.*?)(\d+)$/); // text + trailing digits
  if (!m) return <span className="font-bold">{name}</span>;

  const [, text, digits] = m;
  return (
    <span className="font-bold">
      {text}
      <span className="text-green-500">{digits}</span>
    </span>
  );
}
