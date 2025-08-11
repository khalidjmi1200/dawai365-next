import { NextResponse } from "next/server";
import { getTokenFromCookies, fetchMe } from "./../../../../app/lib/auth-server";
import path from "path";
import fs from "fs/promises";

export const runtime = "nodejs";

const ROOT_DIR = path.join(process.cwd(), "public", "uploads", "prescriptions");
const MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "application/pdf"];

async function ensureDir(dir: string) {
  await fs.mkdir(dir, { recursive: true }).catch(() => {});
}

export async function GET() {
  try {
    const token = await getTokenFromCookies(); // ✅ await
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const me = await fetchMe(token);
    if (!me?.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const dir = path.join(ROOT_DIR, me.id);
    await ensureDir(dir);
    const files = await fs.readdir(dir).catch(() => []);
    const list = await Promise.all(
      files.map(async (name) => {
        const p = path.join(dir, name);
        const stat = await fs.stat(p).catch(() => null);
        if (!stat?.isFile()) return null;
        return {
          name,
          size: stat.size,
          url: `/uploads/prescriptions/${me.id}/${encodeURIComponent(name)}`,
          created_at: stat.birthtime?.toISOString?.() || new Date().toISOString(),
          type: name.toLowerCase().endsWith(".pdf") ? "pdf" : "image",
        };
      })
    );
    return NextResponse.json({ items: list.filter(Boolean) });
  } catch (e) {
    console.error("list prescriptions error:", e);
    return NextResponse.json({ message: "Internal error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const token = await getTokenFromCookies(); // ✅ await
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const me = await fetchMe(token);
    if (!me?.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const form = await req.formData();
    const file = form.get("file") as File | null;
    if (!file) return NextResponse.json({ message: "No file" }, { status: 400 });

    if (!ALLOWED.includes(file.type)) {
      return NextResponse.json({ message: "Only JPG, PNG or PDF are allowed." }, { status: 400 });
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ message: "Max size is 10MB." }, { status: 400 });
    }

    const array = new Uint8Array(await file.arrayBuffer());
    const safeName = `${Date.now()}_${file.name}`.replace(/[^\w.\-]+/g, "_").slice(-120);

    const dir = path.join(ROOT_DIR, me.id);
    await ensureDir(dir);
    await fs.writeFile(path.join(dir, safeName), array);

    return NextResponse.json({
      ok: true,
      item: {
        name: safeName,
        url: `/uploads/prescriptions/${me.id}/${encodeURIComponent(safeName)}`,
        type: file.type === "application/pdf" ? "pdf" : "image",
        size: file.size,
      },
    });
  } catch (e) {
    console.error("upload prescription error:", e);
    return NextResponse.json({ message: "Internal error" }, { status: 500 });
  }
}
