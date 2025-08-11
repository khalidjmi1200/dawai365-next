// src/app/api/auth/register/route.ts
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = await req.json();
  // TODO: call your Medusa store API to create customer (or your backend)
  // e.g., await medusa.store.customers.create(body)
  console.log("REGISTER", body);
  return NextResponse.json({ ok: true });
}
