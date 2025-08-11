import { NextResponse } from "next/server";
import { loginEmailPass, fetchMe } from "./../../../../app/lib/auth-server";
import { AUTH_COOKIE_NAME } from "./../../../../app/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ message: "Missing credentials" }, { status: 400 });
    }

    const token = await loginEmailPass(email, password);
    const customer = await fetchMe(token);

    const secure = process.env.NODE_ENV === "production";
    const res = NextResponse.json({ customer }, { status: 200 });
    res.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure,
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (e: any) {
    return NextResponse.json({ message: e?.message || "Login failed" }, { status: 401 });
  }
}
