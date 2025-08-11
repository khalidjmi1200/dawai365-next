type Props = { params: { id: string } };

export default function OrderDetailPage({ params }: Props) {
  const { id } = params;
  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Order {id}</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-lg border p-3">
          <h2 className="mb-2 text-sm font-semibold">Items</h2>
          <p className="text-sm text-slate-600">Placeholder items list</p>
        </section>
        <section className="rounded-lg border p-3">
          <h2 className="mb-2 text-sm font-semibold">Shipping</h2>
          <p className="text-sm text-slate-600">Placeholder shipping address</p>
        </section>
        <section className="rounded-lg border p-3">
          <h2 className="mb-2 text-sm font-semibold">Payment</h2>
          <p className="text-sm text-slate-600">Placeholder payment summary</p>
        </section>
      </div>
    </div>
  );
}
