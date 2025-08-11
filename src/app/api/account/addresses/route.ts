import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { AUTH_COOKIE_NAME, MEDUSA_PUBLISHABLE_KEY, MEDUSA_STORE_URL } from "./../../../../app/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const jar = await cookies();
  const token = jar.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const me = await fetch(`${MEDUSA_STORE_URL}/customers/me`, {
    headers: {
      authorization: `Bearer ${token}`,
      "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
    },
    cache: "no-store",
  });
  if (!me.ok) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const j = await me.json();

  const addresses = j?.customer?.addresses ?? [];
  const default_id = j?.customer?.metadata?.default_address_id ?? null;

  return NextResponse.json({ addresses, default_id }, { status: 200 });
}

export async function POST(req: Request) {
  const jar = await cookies();
  const token = jar.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));

  const add = await fetch(`${MEDUSA_STORE_URL}/customers/me/addresses`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
      "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  if (!add.ok) {
    const text = await add.text().catch(() => "");
    return NextResponse.json({ message: text || "Create failed" }, { status: add.status });
  }
  const j = await add.json();
  return NextResponse.json({ address: j?.customer?.addresses?.at(-1) ?? null }, { status: 201 });
}
