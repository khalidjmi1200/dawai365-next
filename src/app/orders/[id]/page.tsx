// src/app/orders/[id]/page.tsx
import { medusaFetch } from "@/lib/medusa-server";
import Image from "next/image";

type Props = { params: { id: string } };

// Format minor (paise) to currency
function money(minor: number, currency = "INR") {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format((minor || 0) / 100);
  } catch {
    return ((minor || 0) / 100).toFixed(2);
  }
}

// Keep fields minimal (v2 carts/orders don’t have payment_session*)
const FIELDS = [
  "id",
  "display_id",
  "email",
  "currency_code",
  "customer.id",
  "created_at",
  "shipping_address.*",
  "billing_address.*",
  "shipping_methods.*",
  "items.id",
  "items.title",
  "items.thumbnail",
  "items.quantity",
  "items.unit_price",
  "subtotal",
  "shipping_total",
  "tax_total",
  "discount_total",
  "total",
] as const;

function fieldsParam(fs: readonly string[]) {
  return `fields=${encodeURIComponent(fs.join(","))}`;
}

export default async function OrderPage({ params }: Props) {
  const id = params.id;

  // Try fetching the order by id (public store endpoint)
  let order: any = null;
  let error: string | null = null;
  try {
    const data = await medusaFetch<any>(`/orders/${id}?${fieldsParam(FIELDS)}`, { cache: "no-store" });
    order = data?.order ?? data;
  } catch (e: any) {
    // Fall back without fields (older servers)
    try {
      const data = await medusaFetch<any>(`/orders/${id}`, { cache: "no-store" });
      order = data?.order ?? data;
    } catch (e2: any) {
      error = e2?.message || "Could not load order.";
    }
  }

  if (!order && error) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <h1 className="text-xl font-semibold mb-2">Order</h1>
        <div className="rounded border p-4 bg-red-50 text-red-700">
          {error} — If this is a protected order, sign in and try again.
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <h1 className="text-xl font-semibold mb-2">Order</h1>
        <div className="rounded border p-4">Order not found.</div>
      </div>
    );
  }

  const currency = (order.currency_code || "INR").toUpperCase();
  const items: any[] = order.items ?? [];
  const shippingAddr = order.shipping_address ?? {};
  const created = order.created_at ? new Date(order.created_at) : null;

  return (
    <div className="mx-auto max-w-4xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Thank you!</h1>
          <div className="text-sm text-neutral-600">
            Order <span className="font-semibold">#{order.display_id || order.id}</span>
            {created ? ` • ${created.toLocaleString()}` : null}
          </div>
        </div>
      </div>

      {/* Addresses */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-xl border p-4">
          <div className="font-semibold mb-2">Shipping Address</div>
          <div className="text-sm text-neutral-700 leading-relaxed">
            {shippingAddr.first_name} {shippingAddr.last_name}
            <br />
            {shippingAddr.address_1}
            {shippingAddr.address_2 ? <><br />{shippingAddr.address_2}</> : null}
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
          {items.map((it) => (
            <div key={it.id} className="flex items-center gap-3 px-4 py-3">
              <div className="h-14 w-14 rounded bg-neutral-100 overflow-hidden shrink-0">
                {it.thumbnail ? (
                  <Image src={it.thumbnail} alt={it.title} width={56} height={56} className="w-full h-full object-cover" />
                ) : null}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{it.title}</div>
                <div className="text-xs text-neutral-500">Qty {it.quantity}</div>
              </div>
              <div className="text-sm font-semibold">
                {money((it.unit_price || 0) * (it.quantity || 0), currency)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Totals */}
      <div className="rounded-xl border p-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-neutral-600">Subtotal</span>
          <span className="font-semibold">{money(order.subtotal || 0, currency)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-neutral-600">Shipping</span>
          <span className="font-semibold">{money(order.shipping_total || 0, currency)}</span>
        </div>
        {"tax_total" in order && typeof order.tax_total === "number" && (
          <div className="flex justify-between text-sm">
            <span className="text-neutral-600">Tax</span>
            <span className="font-semibold">{money(order.tax_total || 0, currency)}</span>
          </div>
        )}
        {("discount_total" in order) && typeof order.discount_total === "number" && order.discount_total > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-neutral-600">Discount</span>
            <span className="font-semibold">-{money(order.discount_total || 0, currency)}</span>
          </div>
        )}
        <div className="flex justify-between text-base border-t pt-2">
          <span className="font-bold">Total</span>
          <span className="font-extrabold">{money(order.total || 0, currency)}</span>
        </div>
      </div>

      <div className="pt-2">
        <a href="/" className="inline-block rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-neutral-50">
          Continue shopping
        </a>
      </div>
    </div>
  );
}
