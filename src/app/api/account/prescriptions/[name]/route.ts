import { NextResponse } from "next/server";
import { getTokenFromCookies, fetchMe } from "./../../../../../app/lib/auth-server";
import path from "path";
import fs from "fs/promises";

export const runtime = "nodejs";

export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ name: string }> }
) {
  try {
    const token = await getTokenFromCookies(); // ✅ await
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const me = await fetchMe(token);
    if (!me?.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { name } = await ctx.params; // ✅ already awaited
    const ROOT_DIR = path.join(process.cwd(), "public", "uploads", "prescriptions");
    const filePath = path.join(ROOT_DIR, me.id, name);

    await fs.unlink(filePath);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("delete prescription error:", e);
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }
}
