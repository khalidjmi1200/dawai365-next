import { NextResponse } from "next/server";
import { getTokenFromCookies, fetchMe } from "./../../../../app/lib/auth-server";

export async function GET() {
  const token = await getTokenFromCookies();   // ⬅️ await
  if (!token) return NextResponse.json({ customer: null }, { status: 401 });

  const customer = await fetchMe(token);
  if (!customer) return NextResponse.json({ customer: null }, { status: 401 });

  return NextResponse.json({ customer }, { status: 200 });
}
