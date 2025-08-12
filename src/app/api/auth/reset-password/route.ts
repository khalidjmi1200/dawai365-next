// src/app/api/auth/reset-password/route.ts
import { NextResponse } from "next/server"
import { MEDUSA_AUTH_URL } from "../../../lib/env"
import { setTokenCookie, loginEmailPass } from "../../../lib/auth-server"

export async function POST(req: Request) {
  try {
    const { token, password, email } = await req.json().catch(() => ({}))
    if (!token || !password) {
      return NextResponse.json({ message: "token and password are required" }, { status: 400 })
    }

    if (process.env.NODE_ENV !== "production") {
      console.log("[reset-password] token(len)=", String(token).length, "email=", email)
    }

    const res = await fetch(`${MEDUSA_AUTH_URL}/customer/emailpass/update`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token}`, // <-- must be the reset token
      },
      body: JSON.stringify({ email, password }),
    })

    if (!res.ok) {
      const t = await res.text().catch(() => "")
      if (process.env.NODE_ENV !== "production") {
        console.log("[reset-password] update->status", res.status, "body:", t.slice(0, 200))
      }
      return NextResponse.json({ message: t || "Reset failed" }, { status: 400 })
    }

    if (email) {
      try {
        const newTok = await loginEmailPass(email, password)
        setTokenCookie(newTok)
      } catch { /* ignore */ }
    }

    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error("reset-password error:", e)
    return NextResponse.json({ message: "Internal error" }, { status: 500 })
  }
}
