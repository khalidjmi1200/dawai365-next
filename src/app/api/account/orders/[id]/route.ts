import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { MEDUSA_STORE_URL, MEDUSA_PUBLISHABLE_KEY, AUTH_COOKIE_NAME } from "../../../../lib/env";

function collectPayments(raw: any) {
  // prefer v1 `payments`, else flatten v2 `payment_collections[].payments[]`
  if (Array.isArray(raw?.payments) && raw.payments.length) return raw.payments;

  const pcs = Array.isArray(raw?.payment_collections) ? raw.payment_collections : [];
  const payments = pcs.flatMap((pc: any) =>
    (pc?.payments || []).map((p: any) => ({
      id: p.id,
      provider_id: p.provider_id,
      amount: p.amount,
      currency_code: p.currency_code || pc.currency_code || raw.currency_code,
      created_at: p.created_at,
      captured_at: p.captured_at,
      status: p.captured_at ? "captured" : p.status || "authorized",
    }))
  );
  return payments;
}

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await ctx.params; // ✅ await params
    const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value || "";

    // No `expand` or `fields` – some backends reject them
    const res = await fetch(`${MEDUSA_STORE_URL}/orders/${id}`, {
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
      console.error("Medusa GET /store/orders/:id failed:", res.status, text);
      return NextResponse.json({ message: "Medusa /orders failed" }, { status: 502 });
    }

    const data = await res.json().catch(() => ({}));
    const raw = data?.order ?? data ?? {};

    const order = {
      ...raw,
      payments: collectPayments(raw),
    };

    return NextResponse.json({ order }, { status: 200 });
  } catch (err) {
    console.error("Order detail route crashed:", err);
    return NextResponse.json({ message: "Internal error" }, { status: 500 });
  }
}
