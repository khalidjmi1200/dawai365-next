// app/api/pincode/check/route.ts
import { NextRequest, NextResponse } from "next/server"

export const runtime = "nodejs" // ensure Node runtime

function etaToText(etaDays?: number | null) {
  if (etaDays == null) return undefined
  if (etaDays <= 0) return "today"
  if (etaDays === 1) return "tomorrow"
  return `${etaDays} days`
}

async function fetchJson(url: string, init?: RequestInit) {
  const ctrl = new AbortController()
  const to = setTimeout(() => ctrl.abort(), 8000) // 8s safety timeout
  try {
    const res = await fetch(url, { ...init, signal: ctrl.signal, cache: "no-store" })
    const data = await res.json().catch(() => ({}))
    return { ok: res.ok, status: res.status, data }
  } catch (e) {
    return { ok: false, status: 0, data: null as any }
  } finally {
    clearTimeout(to)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const pincode = String(body?.pincode ?? "").trim()
    const office = body?.office ? String(body.office) : undefined

    // Validate early (friendly for UI)
    if (!/^\d{6}$/.test(pincode)) {
      return NextResponse.json(
        { ok: false, code: "INVALID_PINCODE", message: "Enter a 6-digit pincode" },
        { status: 200 }
      )
    }

    const backend =
      process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL?.replace(/\/+$/, "") || "http://localhost:9000"
    const pubKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY

    if (!pubKey) {
      return NextResponse.json(
        {
          ok: false,
          code: "MISSING_PUBLISHABLE_KEY",
          message: "NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY is not set on the frontend server",
        },
        { status: 200 }
      )
    }

    // 1) Quick verdict (chosen office + reason codes)
    const post = await fetchJson(`${backend}/store/pincode/check`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
        "x-publishable-api-key": pubKey,
      },
      body: JSON.stringify({ pincode, office }),
    })

    const verdict = post.data ?? {}
    const ok = Boolean(verdict?.serviceable)
    const etaDays =
      verdict?.chosen_office?.effective_eta_days ?? verdict?.zone?.eta_days ?? null
    const etaText = ok ? etaToText(etaDays) : undefined
    const code = verdict?.reason_code ?? (post.ok ? "OK" : "ERROR")
    const message = verdict?.reason ?? null

    // 2) Full list (group by inside / outside / unknown)
    let groups:
      | {
          inside: any[]
          outside: any[]
          unknown: any[]
        }
      | undefined = undefined

    let fullResp:
      | {
          version?: string
          pincode?: string
          zone?: any
          store?: any
          offices?: any[]
          recommended_office?: any
          alternates_inside?: any[]
          alternates_outside?: any[]
        }
      | null = null

    const get = await fetchJson(`${backend}/store/pincode/${pincode}`, {
      headers: {
        accept: "application/json",
        "x-publishable-api-key": pubKey,
      },
    })

    if (get.ok && get.data?.offices?.length) {
      fullResp = get.data
      const offices = get.data.offices as any[]
      groups = {
        inside: offices.filter((o) => o?.inside_radius === true),
        outside: offices.filter((o) => o?.inside_radius === false),
        unknown: offices.filter((o) => o?.inside_radius == null),
      }
    }

    // 3) Summaries to help the UI
    const summary = groups
      ? {
          total_offices: (groups.inside.length + groups.outside.length + groups.unknown.length) | 0,
          inside_count: groups.inside.length | 0,
          outside_count: groups.outside.length | 0,
          unknown_count: groups.unknown.length | 0,
        }
      : undefined

    // 4) Ship a friendly, stable shape
    return NextResponse.json({
      ok,
      etaText,
      code,
      message,
      // quick verdict objects
      chosen: verdict?.chosen_office ?? null,
      recommended: verdict?.recommended_office ?? null,
      alternates_inside: verdict?.alternates_inside ?? [],
      alternates_outside: verdict?.alternates_outside ?? [],
      // full groupings for rich UI
      groups, // { inside, outside, unknown }
      summary,
      // keep raw payloads in case UI wants more detail
      details: verdict,
      full: fullResp,
      // echo request for analytics/debug
      input: { pincode, office: office ?? null },
      checked_at: new Date().toISOString(),
      version: "1",
    })
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, code: "CLIENT_ERROR", message: err?.message ?? "Error" },
      { status: 200 }
    )
  }
}
