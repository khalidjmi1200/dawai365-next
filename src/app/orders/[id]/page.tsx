import { medusaFetch } from "@/lib/medusa-server";
import Image from "next/image";
import AutoRedirect from "./AutoRedirect";
import PrintButton from "./PrintButton";
import { CheckCircle2, Home } from "lucide-react";

type Props = {
  // Next (latest) dynamic routes: params/searchParams are async
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ auto?: string; delay?: string }>;
};

// Currency formatting (assumes minor units)
function money(minor: number, currency = "INR") {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format((minor || 0));
  } catch {
    return ((minor || 0)).toFixed(2);
  }
}

// Prefer rich item totals; fall back to unit_price * quantity
function pickItemTotals(it: any) {
  const qty = Number(it?.quantity ?? 1);
  const detail = it?.detail || {};
  const unit =
    detail.unit_price ??
    it?.unit_price ??
    detail.original_unit_price ??
    0;
  const row =
    it?.total ??
    it?.subtotal ??
    detail.total ??
    (Number(unit) * qty || 0);

  return { unit_minor: Number(unit) || 0, row_minor: Number(row) || 0, qty };
}

export default async function OrderPage({ params, searchParams }: Props) {
  // ✅ await the route params per Next’s “sync dynamic APIs” rule
  const { id } = await params;
  const sp = (searchParams ? await searchParams : {}) as { auto?: string; delay?: string };

  // fetch order (no fields first to avoid ORM projection errors; fallback to minimal)
  let order: any = null;
  try {
    const d1 = await medusaFetch<any>(`/orders/${id}`, { cache: "no-store" });
    order = d1?.order ?? d1;
  } catch {
    try {
      const d2 = await medusaFetch<any>(
        `/orders/${id}?fields=id,display_id,email,currency_code,created_at,shipping_address.*,billing_address.*,shipping_methods.*,items.*,subtotal,shipping_total,tax_total,discount_total,total`,
        { cache: "no-store" }
      );
      order = d2?.order ?? d2;
    } catch {
      order = null;
    }
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <h1 className="text-xl font-semibold mb-2">Order</h1>
        <div className="rounded border p-4 bg-red-50 text-red-700">
          We couldn’t load your order. Please refresh or contact support.
        </div>
      </div>
    );
  }

  const currency = (order.currency_code || "INR").toUpperCase();
  const items: any[] = order.items ?? [];
  const shippingAddr = order.shipping_address ?? {};
  const created = order.created_at ? new Date(order.created_at) : null;

  // robust totals with fallbacks
  const totals = {
    subtotal: Number(order.subtotal ?? order?.summary?.subtotal ?? order?.totals?.subtotal ?? 0),
    shipping: Number(order.shipping_total ?? order?.summary?.shipping_total ?? order?.totals?.shipping_total ?? 0),
    tax: Number(order.tax_total ?? order?.summary?.tax_total ?? order?.totals?.tax_total ?? 0),
    discount: Number(order.discount_total ?? order?.summary?.discount_total ?? order?.totals?.discount_total ?? 0),
    total: Number(order.total ?? order?.summary?.total ?? order?.totals?.total ?? 0),
  };

  // ✅ awaited above
  const auto = sp.auto === "1" || sp.auto === "true";
  const delay = Number(sp.delay) || 8;

  return (
    <div className="mx-auto max-w-5xl p-6 space-y-6">
      {/* success header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="h-7 w-7 text-emerald-600" />
          <div>
            <h1 className="text-2xl font-bold">Thank you! Order confirmed</h1>
            <div className="text-sm text-neutral-600">
              Order <span className="font-semibold">#{order.display_id || order.id}</span>
              {created ? ` • ${created.toLocaleString()}` : ""}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold hover:bg-neutral-50"
          >
            <Home className="h-4 w-4" />
            Home
          </a>
          {/* Client component for printing */}
          <PrintButton />
        </div>
      </div>

      {auto && <AutoRedirect seconds={delay} to="/" />}

      {/* Addresses */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-xl border p-4">
          <div className="font-semibold mb-2">Shipping Address</div>
          <div className="text-sm text-neutral-700 leading-relaxed">
            {shippingAddr.first_name} {shippingAddr.last_name}
            <br />
            {shippingAddr.address_1}
            {shippingAddr.address_2 ? (
              <>
                <br />
                {shippingAddr.address_2}
              </>
            ) : null}
            <br />
            {shippingAddr.city} {shippingAddr.postal_code}
            <br />
            {shippingAddr.province} {shippingAddr.country_code?.toUpperCase()}
            <br />
            {shippingAddr.phone}
          </div>
        </div>
        <div className="rounded-xl border p-4">
          <div className="font-semibold mb-2">Contact</div>
          <div className="text-sm text-neutral-700">{order.email}</div>
        </div>
      </div>

      {/* Items */}
      <div className="rounded-xl border overflow-hidden">
        <div className="border-b px-4 py-3 font-semibold bg-neutral-50">Items</div>
        <div className="divide-y">
          {items.map((it) => {
            const { unit_minor, row_minor, qty } = pickItemTotals(it);
            return (
              <div key={it.id} className="flex items-center gap-3 px-4 py-3">
                <div className="h-14 w-14 rounded bg-neutral-100 overflow-hidden shrink-0">
                  {it.thumbnail ? (
                    <Image
                      src={it.thumbnail}
                      alt={it.title}
                      width={56}
                      height={56}
                      className="w-full h-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{it.title}</div>
                  <div className="text-xs text-neutral-500">
                    {qty} × {money(unit_minor, currency)}
                  </div>
                </div>
                <div className="text-sm font-semibold">{money(row_minor, currency)}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Totals */}
      <div className="rounded-xl border p-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-neutral-600">Subtotal</span>
          <span className="font-semibold">{money(totals.subtotal, currency)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-neutral-600">Shipping</span>
          <span className="font-semibold">{totals.shipping === 0 ? "Free" : money(totals.shipping, currency)}</span>
        </div>
        {typeof totals.tax === "number" && (
          <div className="flex justify-between text-sm">
            <span className="text-neutral-600">Tax</span>
            <span className="font-semibold">{money(totals.tax, currency)}</span>
          </div>
        )}
        {typeof totals.discount === "number" && totals.discount > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-neutral-600">Discount</span>
            <span className="font-semibold">-{money(totals.discount, currency)}</span>
          </div>
        )}
        <div className="flex justify-between text-base border-t pt-2">
          <span className="font-bold">Total</span>
          <span className="font-extrabold">{money(totals.total, currency)}</span>
        </div>
      </div>

      <div className="pt-2">
        <a
          href="/"
          className="inline-block rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-neutral-50"
        >
          Continue shopping
        </a>
      </div>
    </div>
  );
}
