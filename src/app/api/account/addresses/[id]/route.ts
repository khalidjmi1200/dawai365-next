import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { AUTH_COOKIE_NAME, MEDUSA_PUBLISHABLE_KEY, MEDUSA_STORE_URL } from "./../../../../../app/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const jar = await cookies();
  const token = jar.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const r = await fetch(`${MEDUSA_STORE_URL}/customers/me/addresses/${params.id}`, {
    method: "POST", // Medusa updates address with POST
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
      "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  if (!r.ok) {
    const text = await r.text().catch(() => "");
    return NextResponse.json({ message: text || "Update failed" }, { status: r.status });
  }
  const j = await r.json();
  return NextResponse.json({ customer: j?.customer ?? null }, { status: 200 });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const jar = await cookies();
  const token = jar.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const r = await fetch(`${MEDUSA_STORE_URL}/customers/me/addresses/${params.id}`, {
    method: "DELETE",
    headers: {
      authorization: `Bearer ${token}`,
      "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
    },
    cache: "no-store",
  });

  if (!r.ok) {
    const text = await r.text().catch(() => "");
    return NextResponse.json({ message: text || "Delete failed" }, { status: r.status });
  }
  return new NextResponse(null, { status: 204 });
}
