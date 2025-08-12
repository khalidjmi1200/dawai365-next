import { NextResponse } from "next/server";
import { MEDUSA_AUTH_URL } from "../../../lib/env";
import { loginEmailPass, setTokenCookie } from "../../../lib/auth-server";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({} as any));
    const token: string | undefined = body.token;
    const password: string | undefined = body.password;
    const email: string | undefined = body.email; // recommended to pass

    if (!token || !password) {
      return NextResponse.json({ message: "token and password are required" }, { status: 400 });
    }

    // This endpoint expects the Bearer to be the *reset token*, not the customer JWT
    const res = await fetch(`${MEDUSA_AUTH_URL}/customer/emailpass/update`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const t = await res.text().catch(() => "");
      return NextResponse.json({ message: t || "Password update failed" }, { status: 400 });
    }

    // Optional: auto-login once the password is changed (only if we have the email)
    if (email) {
      const newTok = await loginEmailPass(email, password);
      setTokenCookie(newTok);
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ message: "Internal error" }, { status: 500 });
  }
}
