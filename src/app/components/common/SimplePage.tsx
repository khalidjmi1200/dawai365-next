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
