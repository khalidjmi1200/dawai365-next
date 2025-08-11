import { NextResponse } from "next/server";
import { loginEmailPass, setTokenCookie, fetchMe } from "./../../../../app/lib/auth-server";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) return NextResponse.json({ message: "Missing credentials" }, { status: 400 });

    const token = await loginEmailPass(email, password);
    await setTokenCookie(token);               // ⬅️ await

    const customer = await fetchMe(token);
    return NextResponse.json({ customer }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ message: e?.message || "Login failed" }, { status: 401 });
  }
}
