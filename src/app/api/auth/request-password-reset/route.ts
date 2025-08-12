import { NextResponse } from "next/server";
import { MEDUSA_AUTH_URL } from "../../../lib/env";
import { getServerUser } from "../../../lib/auth-server";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({} as any));
    // If user is logged in, default to their email; otherwise require body.email
    const me = await getServerUser();
    const email = body.email || me?.email;
    if (!email) return NextResponse.json({ message: "Email is required" }, { status: 400 });

    const res = await fetch(`${MEDUSA_AUTH_URL}/customer/emailpass/reset-password`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });

    if (!res.ok) {
      const t = await res.text().catch(() => "");
      return NextResponse.json({ message: t || "Failed to start reset" }, { status: 400 });
    }

    // Most providers send the link via email. Some return a token in the body (rare).
    let maybe = {} as any;
    try { maybe = await res.json(); } catch {}
    // if provider returns a token, expose it (dev convenience)
    return NextResponse.json({ ok: true, token: maybe.token || null });
  } catch (e) {
    return NextResponse.json({ message: "Internal error" }, { status: 500 });
  }
}
