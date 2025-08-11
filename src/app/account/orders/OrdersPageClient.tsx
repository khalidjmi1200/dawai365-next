"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Package,
  ChevronRight,
  ChevronDown,
  Truck,
  CreditCard,
  ReceiptText,
  MapPin,
} from "lucide-react";
import { useAuth } from "../../contexts/auth-context";
import { useAuthModal } from "../../contexts/auth-modal";

type OrderItem = {
  id: string;
  title: string;
  quantity: number;
  unit_price: number;
  variant?: { title?: string };
  thumbnail?: string;
};

type Order = {
  id: string;
  display_id?: number;
  created_at: string;
  status?: string;
  fulfillment_status?: string;
  payment_status?: string;
  currency_code?: string;
  total?: number;
  items?: OrderItem[];
  shipping_address?: {
    first_name?: string;
    last_name?: string;
    address_1?: string;
    address_2?: string;
    city?: string;
    province?: string;
    postal_code?: string;
    phone?: string;
  };
  fulfillments?: Array<{ tracking_links?: Array<{ url?: string }> }>;
};

export default function OrdersPageClient() {
  const { status } = useAuth();
  const { openLogin } = useAuthModal();

  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());

  async function load() {
    setErr("");
    setLoading(true);
    try {
      const r = await fetch("/api/account/orders?limit=50", {
        credentials: "include",
        cache: "no-store",
      });
      if (r.status === 401) throw new Error("Please sign in to view orders.");
      if (!r.ok) throw new Error("Failed to fetch orders.");
      const j = await r.json();
      setOrders(j.orders ?? []);
    } catch (e: any) {
      setErr(e?.message || "Failed to fetch orders.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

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

  function toggle(id: string) {
    setOpenIds((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Orders</h1>

      {err && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>}

      {loading ? (
        <div className="text-sm text-slate-600">Loading…</div>
      ) : orders.length === 0 ? (
        <div className="rounded-xl border bg-white p-6 text-sm text-slate-600">
          You haven’t placed any orders yet.
        </div>
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => {
            const opened = openIds.has(o.id);
            const first = o.items?.[0];
            const more = Math.max(0, (o.items?.length || 0) - 1);
            const trackUrl = (o.fulfillments || [])
              .flatMap((f) => f.tracking_links || [])
              .find((t) => !!t.url)?.url;

            return (
              <li key={o.id} className="rounded-2xl border bg-white p-4 shadow-sm">
                {/* Row header */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-slate-100">
                      <Package className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">
                        {o.display_id ? `#${o.display_id}` : o.id}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-600">
                        {formatDate(o.created_at)} • {labelStatus(o)}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-sm font-medium">{formatMoney(o.total, o.currency_code)}</span>
                    <button
                      className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs hover:bg-gray-50"
                      onClick={() => toggle(o.id)}
                    >
                      {opened ? "Hide" : "Quick peek"}
                      <ChevronDown className={`h-4 w-4 transition-transform ${opened ? "rotate-180" : ""}`} />
                    </button>
                    <Link
                      href={`/account/orders/${o.id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-xs text-white hover:bg-black"
                    >
                      View details <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>

                {/* Inline preview */}
                {opened && (
                  <div className="mt-4 grid gap-3 md:grid-cols-[1.2fr,0.8fr]">
                    {/* Items preview */}
                    <div className="rounded-xl border p-3">
                      <div className="mb-2 text-xs font-semibold text-slate-700">Items</div>
                      {o.items?.map((it) => (
                        <div key={it.id} className="flex items-center gap-3 py-1.5">
                          <Thumb src={it.thumbnail} />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-medium">{it.title}</div>
                            <div className="text-xs text-slate-600">
                              {it.variant?.title || "Default"} • Qty {it.quantity}
                            </div>
                          </div>
                          <div className="text-sm font-medium">
                            {formatMoney(it.unit_price * it.quantity, o.currency_code)}
                          </div>
                        </div>
                      ))}
                      {!o.items?.length && <div className="text-xs text-slate-500">—</div>}
                    </div>

                    {/* Shipping + actions */}
                    <div className="space-y-3">
                      <div className="rounded-xl border p-3">
                        <div className="mb-2 text-xs font-semibold text-slate-700">Ship to</div>
                        {o.shipping_address ? (
                          <div className="text-sm text-slate-700">
                            <div className="font-medium">
                              {[o.shipping_address.first_name, o.shipping_address.last_name]
                                .filter(Boolean)
                                .join(" ")}
                            </div>
                            <div className="text-xs text-slate-600">
                              {o.shipping_address.address_1}
                              {o.shipping_address.address_2 ? `, ${o.shipping_address.address_2}` : ""}
                              {[
                                o.shipping_address.city,
                                o.shipping_address.province,
                                o.shipping_address.postal_code && `- ${o.shipping_address.postal_code}`,
                              ]
                                .filter(Boolean)
                                .join(", ")}
                              <div>India (IN)</div>
                              {o.shipping_address.phone && <div className="mt-1">📞 {o.shipping_address.phone}</div>}
                            </div>
                          </div>
                        ) : (
                          <div className="text-xs text-slate-500">—</div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <a
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs ${
                            trackUrl ? "hover:bg-gray-50" : "opacity-50"
                          }`}
                          href={trackUrl || "#"}
                          target={trackUrl ? "_blank" : undefined}
                          rel="noreferrer"
                          aria-disabled={!trackUrl}
                          onClick={(e) => !trackUrl && e.preventDefault()}
                        >
                          <Truck className="h-4 w-4" /> Track
                        </a>
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs opacity-50"
                          title="Invoice coming soon"
                          disabled
                        >
                          <ReceiptText className="h-4 w-4" /> Invoice
                        </button>
                        <Link
                          href={`/account/orders/${o.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs hover:bg-gray-50"
                        >
                          <CreditCard className="h-4 w-4" /> Payment
                        </Link>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tiny footer hint */}
                {!opened && first && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-slate-600">
                    <Thumb src={first.thumbnail} />
                    <span className="truncate">{first.title}</span>
                    {!!more && <span className="text-slate-500">+ {more} more</span>}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ——— helpers ——— */

function labelStatus(o: Order) {
  // prefer fulfillment, then payment, then generic status
  return o.fulfillment_status || o.payment_status || o.status || "Processing";
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

function formatMoney(amount?: number, currency?: string) {
  if (typeof amount !== "number") return "";
  const code = (currency || "inr").toUpperCase();
  const major = amount;
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: code,
      maximumFractionDigits: 2,
    }).format(major);
  } catch {
    return `₹${major.toFixed(2)}`;
  }
}

function Thumb({ src }: { src?: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className="h-7 w-7 rounded object-cover ring-1 ring-slate-200" />
  ) : (
    <span className="h-7 w-7 rounded bg-slate-100 ring-1 ring-slate-200" />
  );
}
