export default function OrdersPage() {
  // Placeholder data (swap with real orders)
  const orders = [
    { id: "ORD-1024", date: "Aug 09, 2025", total: 869, status: "Shipped" },
    { id: "ORD-1023", date: "Aug 02, 2025", total: 399, status: "Delivered" },
  ];

  return (
    <div className="container mx-auto px-4 sm:px-6 py-6">
      <h1 className="text-xl md:text-2xl font-bold mb-4">Your Orders</h1>

      <div className="space-y-3">
        {orders.map((o) => (
          <a
            key={o.id}
            href={`/orders/${o.id}`}
            className="block rounded-2xl border border-slate-200 bg-white p-4 hover:border-slate-300"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm md:text-base font-semibold">{o.id}</div>
              <span className="text-xs text-slate-500">{o.date}</span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <div className="text-sm text-slate-600">Total: <span className="font-semibold">₹{o.total}</span></div>
              <span className="inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold
                border-emerald-200 text-emerald-800 bg-emerald-50">
                {o.status}
              </span>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
