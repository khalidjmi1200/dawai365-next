import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const COOKIE = "wl";
const MAX_AGE = 60 * 60 * 24 * 180; // 180 days

async function readList(): Promise<string[]> {
  const jar = await cookies();
  const v = jar.get(COOKIE)?.value;
  if (!v) return [];
  try {
    return JSON.parse(decodeURIComponent(v)) as string[];
  } catch {
    return [];
  }
}

async function writeList(list: string[]) {
  const jar = await cookies();
  jar.set({
    name: COOKIE,
    value: encodeURIComponent(JSON.stringify(list)),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function GET() {
  const items = await readList();
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  try {
    const { slug } = await req.json();
    if (!slug || typeof slug !== "string") {
      return NextResponse.json({ error: "slug required" }, { status: 400 });
    }
    const current = await readList();
    const set = new Set(current);
    set.add(slug);
    const items = Array.from(set);
    await writeList(items);
    return NextResponse.json({ ok: true, items });
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
}
