import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME } from "./../../../../app/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const res = new NextResponse(null, { status: 204 });
  res.cookies.delete(AUTH_COOKIE_NAME);
  return res;
}
