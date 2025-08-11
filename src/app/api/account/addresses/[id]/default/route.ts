import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { AUTH_COOKIE_NAME, MEDUSA_PUBLISHABLE_KEY, MEDUSA_STORE_URL } from "./../../../../../../app/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const jar = await cookies();
  const token = jar.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  // Store default id in customer.metadata
  const r = await fetch(`${MEDUSA_STORE_URL}/customers/me`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
      "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
    },
    body: JSON.stringify({ metadata: { default_address_id: params.id } }),
    cache: "no-store",
  });

  if (!r.ok) {
    const text = await r.text().catch(() => "");
    return NextResponse.json({ message: text || "Set default failed" }, { status: r.status });
  }
  return new NextResponse(null, { status: 204 });
}
