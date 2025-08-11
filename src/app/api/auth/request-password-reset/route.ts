import { NextResponse } from "next/server";
import { MEDUSA_AUTH_URL } from "../../../lib/env";

export async function POST(req: Request) {
  try {
    const { email } = await req.json().catch(() => ({ email: "" }));
    if (!email) return NextResponse.json({ message: "Email is required" }, { status: 400 });

    const res = await fetch(`${MEDUSA_AUTH_URL}/customer/emailpass/reset-password`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const text = await res.text().catch(() => "");
    // Some providers return { token } in dev; surface it to help testing
    let token: string | undefined;
    try {
      const j = JSON.parse(text);
      token = j?.token || j?.access_token;
    } catch {}
    if (!res.ok) return NextResponse.json({ message: text || "Reset request failed" }, { status: 400 });

    return NextResponse.json({ ok: true, token }); // token may be undefined in prod (email sent)
  } catch (e) {
    console.error("request-password-reset error:", e);
    return NextResponse.json({ message: "Internal error" }, { status: 500 });
  }
}
