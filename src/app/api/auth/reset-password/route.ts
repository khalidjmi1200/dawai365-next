// src/app/api/auth/reset-password/route.ts
import { NextResponse } from "next/server"
import { MEDUSA_AUTH_URL, MEDUSA_STORE_URL, MEDUSA_PUBLISHABLE_KEY } from "../../../lib/env"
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

    // 1) Update password in Medusa using the reset token
    const res = await fetch(`${MEDUSA_AUTH_URL}/customer/emailpass/update`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token}`, // reset token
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

    // 2) Optionally log user in after reset
    if (email) {
      try {
        const newTok = await loginEmailPass(email, password)
        setTokenCookie(newTok)
      } catch {
        // ignore; reset succeeded
      }
    }

    // 3) Notify Medusa (store route) -> emits notify.password_changed -> subscriber sends alert email
    if (!MEDUSA_PUBLISHABLE_KEY && process.env.NODE_ENV !== "production") {
      console.warn("[reset-password] Missing MEDUSA_PUBLISHABLE_API_KEY; skipping notify")
    }
    if (email && MEDUSA_PUBLISHABLE_KEY) {
      try {
        await fetch(`${MEDUSA_STORE_URL}/notify/password-changed`, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY, // ✅ required for /store/*
          },
          body: JSON.stringify({ email }),
        })
      } catch {
        if (process.env.NODE_ENV !== "production") {
          console.log("[reset-password] notify.password_changed failed (ignored)")
        }
      }
    }

    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error("reset-password error:", e)
    return NextResponse.json({ message: "Internal error" }, { status: 500 })
  }
}
