import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { AUTH_COOKIE_NAME, MEDUSA_STORE_URL, MEDUSA_PUBLISHABLE_KEY } from "./../../../../app/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { first_name, last_name, phone, prefs } = body || {};

  const jar = await cookies();
  const token = jar.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  // Build Medusa payload
  const payload: Record<string, any> = {};
  if (first_name !== undefined) payload.first_name = first_name;
  if (last_name !== undefined) payload.last_name = last_name;
  if (phone !== undefined) payload.phone = phone;
  if (prefs) {
    payload.metadata = {
      whatsapp_opt_in: !!prefs.whatsapp_opt_in,
      email_opt_in: !!prefs.email_opt_in,
    };
  }

  const res = await fetch(`${MEDUSA_STORE_URL}/customers/me`, {
    method: "POST", // Medusa updates customer with POST /store/customers/me
    headers: {
      "content-type": "application/json",
      "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    return NextResponse.json({ message: text || "Update failed" }, { status: res.status });
  }

  const json = await res.json().catch(() => ({}));
  return NextResponse.json({ customer: json.customer ?? null }, { status: 200 });
}
