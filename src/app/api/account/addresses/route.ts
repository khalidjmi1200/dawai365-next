// src/app/api/account/addresses/route.ts
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { address } = await req.json();
  // TODO: persist via Medusa (customer addresses) or your DB
  console.log("SAVE ADDRESS", address);
  return NextResponse.json({ ok: true });
}
