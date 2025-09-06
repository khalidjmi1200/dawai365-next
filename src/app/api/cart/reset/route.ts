// src/app/api/cart/reset/route.ts
import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { CART_COOKIE_NAME } from "@/lib/env"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/**
 * POST /api/cart/reset
 * Clears the cart cookie so the next visit creates a fresh cart.
 */
export async function POST() {
  const jar = await cookies()
  const res = NextResponse.json({ ok: true })
  // unset cookie
  res.cookies.set(CART_COOKIE_NAME, "", { path: "/", httpOnly: true, sameSite: "lax", maxAge: 0 })
  return res
}
