import { NextResponse } from "next/server";
import { clearTokenCookie } from "./../../../../app/lib/auth-server";


export async function POST() {
  await clearTokenCookie();                    // ⬅️ await
  return new NextResponse(null, { status: 204 });
}
