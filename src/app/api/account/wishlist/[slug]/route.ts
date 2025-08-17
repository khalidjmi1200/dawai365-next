import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const COOKIE = "wl";
const MAX_AGE = 60 * 60 * 24 * 180;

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

// 👇 params is a Promise in your setup — await it
export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ slug: string }> }
) {
  const { slug } = await ctx.params;

  if (!slug) {
    return NextResponse.json({ error: "slug required" }, { status: 400 });
  }

  const list = (await readList()).filter((s) => s !== slug);
  await writeList(list);
  return NextResponse.json({ ok: true, items: list });
}
