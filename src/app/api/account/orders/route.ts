import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { MEDUSA_STORE_URL, MEDUSA_PUBLISHABLE_KEY, AUTH_COOKIE_NAME } from "../../../lib/env";

function normalizeOrder(o: any) {
  // mirror the detail route’s payments normalization
  const pcs = Array.isArray(o?.payment_collections) ? o.payment_collections : [];
  const payments =
    Array.isArray(o?.payments) && o.payments.length
      ? o.payments
      : pcs.flatMap((pc: any) =>
          (pc?.payments || []).map((p: any) => ({
            id: p.id,
            provider_id: p.provider_id,
            amount: p.amount,
            currency_code: p.currency_code || pc.currency_code || o.currency_code,
            created_at: p.created_at,
            captured_at: p.captured_at,
            status: p.captured_at ? "captured" : p.status || "authorized",
          }))
        );

  return { ...o, payments };
}

export async function GET(req: Request) {
  try {
    const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value || "";
    const url = new URL(`${MEDUSA_STORE_URL}/orders`, req.url);
    // keep your existing passthrough params like limit/offset if you want
    const limit = new URL(req.url).searchParams.get("limit") || "50";
    url.searchParams.set("limit", limit);
    // No `expand`/`fields` – avoid 400 on backends that restrict them

    const res = await fetch(url.toString(), {
      headers: {
        "content-type": "application/json",
        "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      cache: "no-store",
    });

    if (res.status === 401) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.error("Medusa GET /store/orders failed:", res.status, text);
      return NextResponse.json({ message: "Medusa /orders failed" }, { status: 502 });
    }

    const data = await res.json().catch(() => ({}));
    const rawOrders = data?.orders ?? data ?? [];
    const orders = Array.isArray(rawOrders) ? rawOrders.map(normalizeOrder) : [];
    return NextResponse.json({ orders }, { status: 200 });
  } catch (err) {
    console.error("Orders list route crashed:", err);
    return NextResponse.json({ message: "Internal error" }, { status: 500 });
  }
}
