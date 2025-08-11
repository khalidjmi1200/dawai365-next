"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Package,
  Truck,
  CreditCard,
  ReceiptText,
  CalendarDays,
} from "lucide-react";
import { useAuth } from "../../../contexts/auth-context";
import { useAuthModal } from "../../../contexts/auth-modal";

/* ---------------------- Types (subset of Medusa order) --------------------- */
type Payment = {
  id: string;
  provider_id?: string;
  amount?: number;
  currency_code?: string;
  captured_at?: string | null;
  created_at?: string;
  status?: string;
};

type ShippingMethod = {
  id: string;
  name?: string;
  amount?: number;
  data?: any;
};

type TrackingLink = { url?: string | null };

type Fulfillment = {
  id: string;
  created_at?: string;
  shipped_at?: string | null;
  delivered_at?: string | null;
  tracking_links?: TrackingLink[];
};

type OrderItem = {
  id: string;
  title: string;
  quantity: number;
  unit_price: number;
  variant?: { title?: string; sku?: string };
  thumbnail?: string;
};

type Address = {
  first_name?: string;
  last_name?: string;
  address_1?: string;
  address_2?: string;
  city?: string;
  province?: string;
  postal_code?: string;
  phone?: string;
  country_code?: string;
};

type Order = {
  id: string;
  display_id?: number;
  created_at: string;
  status?: string;               // e.g. pending
  fulfillment_status?: string;   // e.g. delivered
  payment_status?: string;       // e.g. captured

  currency_code?: string;
  subtotal?: number;
  shipping_total?: number;
  discount_total?: number;
  tax_total?: number;
  total?: number;

  // optional summary fields (Medusa v2)
  summary?: {
    paid_total?: number;
    transaction_total?: number;
  };

  items?: OrderItem[];
  shipping_methods?: ShippingMethod[];
  fulfillments?: Fulfillment[];
  payments?: Payment[];

  shipping_address?: Address;
  billing_address?: Address | null;
};

/* --------------------------------- Page ----------------------------------- */

export default function OrderDetailClient({ id }: { id: string }) {
  const { status } = useAuth();
  const { openLogin } = useAuthModal();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  async function load() {
    setErr("");
    setLoading(true);
    try {
      const r = await fetch(`/api/account/orders/${id}`, {
        credentials: "include",
        cache: "no-store",
      });
      if (r.status === 401) throw new Error("Please sign in to view the order.");
      if (!r.ok) throw new Error("Failed to fetch order.");
      const j = await r.json();
      setOrder(j.order ?? j);
    } catch (e: any) {
      setErr(e?.message || "Failed to fetch order.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  if (status === "unauthenticated") {
    return (
      <div className="space-y-3">
        <p className="text-sm">Please sign in to view your orders.</p>
        <button className="rounded-md border px-3 py-1.5 text-sm" onClick={openLogin}>
          Sign in
        </button>
      </div>
    );
  }

  // helpers computed once we have order
  const payMethod = order ? getPaymentMethod(order) : "—";
  const { deliveredAt, deliveredLabel } = order
    ? getDeliveryTime(order)
    : { deliveredAt: "", deliveredLabel: "" };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">
          {order?.display_id ? `Order #${order.display_id}` : "Order"}
        </h1>
        <Link
          href="/account/orders"
          className="inline-flex items-center gap-2 text-sm text-slate-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to orders
        </Link>
      </div>

      {err && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>}

      {loading || !order ? (
        <div className="text-sm text-slate-600">Loading…</div>
      ) : (
        <>
          {/* Top status strip — label each pill by category */}
          <section className="flex flex-wrap items-center gap-2 rounded-2xl border bg-white p-4">
            <LabeledPill label="Order" value={order.status || "processing"} icon={<Package className="h-4 w-4" />} />
            <LabeledPill
              label="Fulfillment"
              value={order.fulfillment_status || "—"}
              icon={<Truck className="h-4 w-4" />}
            />
            <LabeledPill
              label="Payment"
              value={order.payment_status || "—"}
              icon={<CreditCard className="h-4 w-4" />}
            />
            <div className="ml-auto inline-flex items-center gap-1 text-sm text-slate-600">
              <CalendarDays className="h-4 w-4" />
              {formatDateTime(order.created_at)}
            </div>
          </section>

          {/* Summary grid: Items + Totals */}
          <section className="grid gap-3 md:grid-cols-[1.3fr,0.7fr]">
            {/* Items */}
            <div className="rounded-2xl border bg-white p-4">
              <h2 className="mb-3 text-sm font-semibold">Items</h2>
              <ul className="divide-y">
                {order.items?.map((it) => (
                  <li key={it.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <Thumb src={it.thumbnail} />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium">{it.title}</div>
                        <div className="text-xs text-slate-600">
                          {it.variant?.title || "Default"} {it.variant?.sku ? `• ${it.variant.sku}` : ""} • Qty{" "}
                          {it.quantity}
                        </div>
                      </div>
                    </div>
                    <div className="text-sm font-medium">
                      {formatMoney(it.unit_price * it.quantity, order.currency_code)}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Totals summary (like Medusa admin) */}
            <div className="rounded-2xl border bg-white p-4">
              <h2 className="mb-3 text-sm font-semibold">Summary</h2>
              <Row label="Item Subtotal" value={formatMoney(order.subtotal, order.currency_code)} />
              <Row label="Shipping Subtotal" value={formatMoney(order.shipping_total, order.currency_code)} />
              {!!order.discount_total && (
                <Row label="Discount Subtotal" value={`- ${formatMoney(order.discount_total, order.currency_code)}`} />
              )}
              <Row label="Tax Total" value={formatMoney(order.tax_total, order.currency_code)} />
              <div className="mt-3 border-t pt-3">
                <Row strong label="Order Total" value={formatMoney(order.total, order.currency_code)} />
              </div>

              {/* Paid/outstanding, with summary fallback */}
              <PaymentsMini order={order} />
            </div>
          </section>

          {/* Shipping + Payments + Addresses */}
          <section className="grid gap-3 md:grid-cols-3">
            {/* Shipping & fulfillment */}
            <div className="rounded-2xl border bg-white p-4">
              <h2 className="mb-3 text-sm font-semibold">Shipping</h2>

              {/* method + charge */}
              {order.shipping_methods?.length ? (
                <ul className="space-y-2 text-sm">
                  {order.shipping_methods.map((sm) => (
                    <li key={sm.id} className="flex items-center justify-between">
                      <span>{sm.name || "Shipping"}</span>
                      <span className="font-medium">
                        {formatMoney(
                          typeof sm.amount === "number" ? sm.amount : order.shipping_total,
                          order.currency_code
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-sm text-slate-600">—</div>
              )}

              {/* delivery time */}
              <div className="mt-4">
                <h3 className="mb-2 text-sm font-semibold">Delivery</h3>
                {deliveredAt ? (
                  <div className="text-sm text-slate-700">
                    {deliveredLabel}: {formatDateTime(deliveredAt)}
                  </div>
                ) : (
                  <div className="text-sm text-slate-600">Not delivered yet</div>
                )}
              </div>

              {/* Track link */}
              <div className="mt-3">
                {firstTrackingUrl(order) ? (
                  <a
                    className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs hover:bg-gray-50"
                    href={firstTrackingUrl(order)!}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Truck className="h-4 w-4" /> Track
                  </a>
                ) : (
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs opacity-50"
                    disabled
                  >
                    <Truck className="h-4 w-4" /> Track
                  </button>
                )}
              </div>
            </div>

            {/* Payments block */}
            <div className="rounded-2xl border bg-white p-4">
              <h2 className="mb-1 text-sm font-semibold">Payments</h2>
              <div className="mb-2 text-xs text-slate-600">
                Payment method: <span className="font-medium text-slate-800">{payMethod}</span>
              </div>

              {order.payments?.length ? (
                <ul className="space-y-2 text-sm">
                  {order.payments.map((p) => (
                    <li key={p.id} className="rounded-xl border p-2">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-700">
                          {humanProvider(p.provider_id)} • {formatDateTime(p.created_at || order.created_at)}
                        </span>
                        <StatusBadge status={p.status || (p.captured_at ? "captured" : "authorized")} />
                      </div>
                      <div className="mt-1 flex items-center justify-between">
                        <span className="text-slate-600">Payment ID: {p.id}</span>
                        <span className="font-medium">
                          {formatMoney(p.amount, p.currency_code || order.currency_code)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-sm text-slate-600">No payments recorded yet.</div>
              )}

              <button
                type="button"
                className="mt-3 inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs opacity-50"
                title="Invoice coming soon"
                disabled
              >
                <ReceiptText className="h-4 w-4" /> Download invoice
              </button>
            </div>

            {/* Addresses */}
            <div className="space-y-3">
              <div className="rounded-2xl border bg-white p-4">
                <h2 className="mb-3 text-sm font-semibold">Shipping address</h2>
                <AddressBlock a={order.shipping_address} />
              </div>
              <div className="rounded-2xl border bg-white p-4">
                <h2 className="mb-3 text-sm font-semibold">Billing address</h2>
                <AddressBlock a={order.billing_address || order.shipping_address} />
              </div>
            </div>
          </section>

          {/* Activity (simple) */}
          <section className="rounded-2xl border bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold">Activity</h2>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center justify-between">
                <span>Order placed</span>
                <span className="text-slate-600">{formatDateTime(order.created_at)}</span>
              </li>
              {/* Add more events here if you store them in metadata */}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}

/* ------------------------------ UI helpers ------------------------------- */

function PaymentsMini({ order }: { order: Order }) {
  const payments = order.payments || [];
  const currency = order.currency_code;

  const paidFromPayments = payments
    .filter((p) => (p.status || "").toLowerCase() === "captured" || !!p.captured_at)
    .reduce((acc, p) => acc + (p.amount || 0), 0);

  // If Medusa v2 summary exists, prefer that number
  const paid = typeof order.summary?.paid_total === "number" ? order.summary!.paid_total! : paidFromPayments;

  const total = order.total || 0;
  const outstanding = Math.max(0, total - paid);

  return (
    <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm">
      <div className="flex items-center justify-between">
        <span className="text-slate-600">Total paid by customer</span>
        <span className="font-medium">{formatMoney(paid, currency)}</span>
      </div>
      <div className="mt-2 border-t pt-2 flex items-center justify-between">
        <span className="text-slate-700 font-medium">Outstanding amount</span>
        <span className="font-semibold">{formatMoney(outstanding, currency)}</span>
      </div>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value?: string; strong?: boolean }) {
  return (
    <div className={`flex items-center justify-between text-sm ${strong ? "font-semibold" : ""}`}>
      <span className="text-slate-600">{label}</span>
      <span>{value}</span>
    </div>
  );
}

function Thumb({ src }: { src?: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className="h-9 w-9 rounded object-cover ring-1 ring-slate-200" />
  ) : (
    <span className="h-9 w-9 rounded bg-slate-100 ring-1 ring-slate-200" />
  );
}

function LabeledPill({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm">
      {icon}
      <span className="text-slate-500">{label}:</span>
      <span className="font-medium text-slate-800">{value}</span>
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const s = (status || "").toLowerCase();
  const style =
    s === "captured" || s === "paid"
      ? "bg-emerald-50 text-emerald-700"
      : s === "authorized"
      ? "bg-blue-50 text-blue-700"
      : s === "pending"
      ? "bg-yellow-50 text-yellow-700"
      : "bg-slate-100 text-slate-700";
  return <span className={`rounded-full px-2 py-0.5 text-xs ${style}`}>{status || "—"}</span>;
}

function AddressBlock({ a }: { a?: Address | null }) {
  if (!a) return <div className="text-sm text-slate-600">—</div>;
  return (
    <div className="text-sm text-slate-700">
      <div className="font-medium">
        {[a.first_name, a.last_name].filter(Boolean).join(" ")}
      </div>
      <div>{a.address_1}</div>
      {a.address_2 && <div>{a.address_2}</div>}
      <div>
        {[a.city, a.province].filter(Boolean).join(", ")} {a.postal_code && `- ${a.postal_code}`}
      </div>
      <div>India (IN)</div>
      {a.phone && <div className="mt-1">📞 {a.phone}</div>}
    </div>
  );
}

/* ------------------------------ formatters & derivations ------------------- */

function humanProvider(pid?: string) {
  if (!pid) return "Payment";
  const p = pid.toLowerCase();
  if (p.includes("stripe")) return "Stripe";
  if (p.includes("razor")) return "Razorpay";
  if (p.includes("cod")) return "Cash on Delivery";
  if (p.includes("system_default")) return "Cash / Default";
  return pid.replace(/^pp?_?/, "").replace(/_/g, " ");
}

function getPaymentMethod(order: Order) {
  const first = order.payments?.[0];
  return first ? humanProvider(first.provider_id) : "—";
}

function getDeliveryTime(order: Order) {
  const f = order.fulfillments?.[0];
  const deliveredAt = f?.delivered_at || f?.shipped_at || f?.created_at || "";
  const deliveredLabel = f?.delivered_at ? "Delivered on" : f?.shipped_at ? "Shipped on" : f?.created_at ? "Packed on" : "";
  return { deliveredAt, deliveredLabel };
}

function firstTrackingUrl(order: Order) {
  return (order.fulfillments || [])
    .flatMap((f) => f.tracking_links || [])
    .find((t) => !!t.url)?.url || null;
}

function formatDateTime(iso?: string) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
}

function formatMoney(amount?: number, currency?: string) {
  if (typeof amount !== "number") return "—";
  const code = (currency || "inr").toUpperCase();
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: code,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `₹${amount.toFixed(2)}`;
  }
}
