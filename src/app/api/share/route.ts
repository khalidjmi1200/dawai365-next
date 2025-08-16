import { NextResponse } from "next/server";
import { signPayload, type SharePayload } from "@/lib/share";

function getBaseUrl(req: Request) {
  // Prefer env, else infer from request
  const envBase = process.env.NEXT_PUBLIC_BASE_URL;
  if (envBase) return envBase.replace(/\/+$/, "");
  const url = new URL(req.url);
  return `${url.protocol}//${url.host}`;
}

export async function POST(req: Request) {
  try {
    const { slug, variantId, customerId } = await req.json();

    if (!slug || typeof slug !== "string") {
      return NextResponse.json({ error: "slug required" }, { status: 400 });
    }

    const payload: SharePayload = {
      s: slug,
      v: typeof variantId === "string" ? variantId : undefined,
      u: typeof customerId === "string" ? customerId : undefined,
      t: Date.now(),
    };

    const code = signPayload(payload);
    const base = getBaseUrl(req);
    const url = `${base}/s/${code}`;

    return NextResponse.json({ url, code });
  } catch (e) {
    return NextResponse.json({ error: "failed to create share link" }, { status: 500 });
  }
}
