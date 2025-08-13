// src/app/api/auth/request-password-reset/route.ts
import { NextResponse } from "next/server";
import { MEDUSA_AUTH_URL } from "../../../lib/env";
import { getServerUser } from "../../../lib/auth-server";

// --- very simple in-memory throttle (OK for 1 instance dev) ---
const bucket = new Map<string, { countHour: number; countDay: number; tsHour: number; tsDay: number; lastAt: number }>();
const NOW = () => Date.now();

function checkThrottle(key: string) {
  const now = NOW();
  const hour = 60 * 60 * 1000;
  const day = 24 * hour;
  const e = bucket.get(key) ?? { countHour: 0, countDay: 0, tsHour: now, tsDay: now, lastAt: 0 };

  // 1 request / 30s cool-down
  if (now - e.lastAt < 30_000) return "Please wait a few seconds before requesting again.";

  // reset rolling windows
  if (now - e.tsHour > hour) { e.tsHour = now; e.countHour = 0; }
  if (now - e.tsDay  > day ) { e.tsDay  = now; e.countDay  = 0; }

  if (e.countHour >= 5) return "Too many requests this hour. Try again later.";
  if (e.countDay  >= 20) return "Daily limit reached. Try again tomorrow.";

  // consume
  e.countHour++; e.countDay++; e.lastAt = now;
  bucket.set(key, e);
  return null;
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({} as any));
    const me = await getServerUser();
    const email = (body.email || me?.email || "").trim();
    if (!email) return NextResponse.json({ message: "Email is required" }, { status: 400 });

    // key by ip+email
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const limitMsg = checkThrottle(`${ip}:${email.toLowerCase()}`);
    if (limitMsg) return NextResponse.json({ message: limitMsg }, { status: 429 });

    const res = await fetch(`${MEDUSA_AUTH_URL}/customer/emailpass/reset-password`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ identifier: email }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return NextResponse.json({ message: text || "Failed to start reset" }, { status: 400 });
    }

    let maybe: any = null;
    try { maybe = await res.json(); } catch {}
    return NextResponse.json({ ok: true, token: maybe?.token ?? null });
  } catch (e) {
    console.error("request-password-reset error:", e);
    return NextResponse.json({ message: "Internal error" }, { status: 500 });
  }
}
