// src/app/api/auth/request-password-reset/route.ts
import { NextResponse } from "next/server";
import { MEDUSA_AUTH_URL } from "../../../lib/env";
import { getServerUser } from "../../../lib/auth-server";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({} as any));
    const me = await getServerUser();
    const email = (body.email || me?.email || "").trim();

    if (!email) {
      return NextResponse.json({ message: "Email is required" }, { status: 400 });
    }

    // ✅ Send ONLY the expected field
    const res = await fetch(`${MEDUSA_AUTH_URL}/customer/emailpass/reset-password`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ identifier: email }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return NextResponse.json({ message: text || "Failed to start reset" }, { status: 400 });
    }

    // Many backends return plain text "Created"; json is optional
    let maybe: any = null;
    try { maybe = await res.json(); } catch {}
    return NextResponse.json({ ok: true, token: maybe?.token ?? null });
  } catch (e) {
    console.error("request-password-reset error:", e);
    return NextResponse.json({ message: "Internal error" }, { status: 500 });
  }
}
