import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { AUTH_COOKIE_NAME } from "./../../../../app/lib/env";
import { fetchMe } from "./../../../../app/lib/auth-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const jar = await cookies();
  const token = jar.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ customer: null }, { status: 401 });

  const customer = await fetchMe(token);
  if (!customer) return NextResponse.json({ customer: null }, { status: 401 });

  return NextResponse.json({ customer }, { status: 200 });
}
