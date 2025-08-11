import Link from "next/link";

export default function OrdersPage() {
  // placeholder rows
  const rows = [{ id: "ord_test_1", date: "Aug 11", total: "₹1,299", status: "Processing" }];
  return (
    <div>
      <h1 className="mb-4 text-lg font-semibold">Orders</h1>
      <div className="divide-y rounded-lg border">
        {rows.map(r => (
          <Link key={r.id} href={`/account/orders/${r.id}`} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50">
            <div className="text-sm">
              <div className="font-medium">{r.id}</div>
              <div className="text-slate-500">{r.date} • {r.status}</div>
            </div>
            <div className="text-sm font-semibold">{r.total}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
