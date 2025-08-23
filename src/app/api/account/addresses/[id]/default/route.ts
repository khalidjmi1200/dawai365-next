// src/app/api/account/addresses/[id]/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { AUTH_COOKIE_NAME, MEDUSA_PUBLISHABLE_KEY, MEDUSA_STORE_URL } from "@/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function DELETE(_req: Request, ctx: any) {
  const { id } = (ctx?.params ?? {}) as { id?: string };
  if (!id) {
    return NextResponse.json({ message: "Missing address id" }, { status: 400 });
  }

  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  // 🔁 Adjust the path to match your Medusa API if different
  const r = await fetch(`${MEDUSA_STORE_URL}/customers/me/addresses/${id}`, {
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
