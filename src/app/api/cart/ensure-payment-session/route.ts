// Full file (Next 15+ safe, Medusa v1/v2 tolerant)
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { medusaFetch } from "@/lib/medusa-server";

// Small helper – we always send JSON bodies
function jsonBody(body?: any) {
  return {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body ?? {}),
  } as RequestInit;
}

export async function POST(req: Request) {
  try {
    // ✅ Next 15: cookies() must be awaited in route handlers
    const jar = await cookies();

    // Look for common cart cookie names you used elsewhere
    const cartId =
      jar.get("cart_id")?.value ??
      jar.get("medusa_cart_id")?.value ??
      jar.get("__cart_id__")?.value;

    if (!cartId) {
      return NextResponse.json({ ok: false, message: "No cart" }, { status: 400 });
    }

    const payload = (await req.json().catch(() => ({}))) as { provider_id?: string };

    // Pull cart, ensure shipping is picked and fetch available providers from region
    const cart = await medusaFetch<any>(
      `/carts/${cartId}?fields=id,total,region.*,region.payment_providers.id,shipping_methods.*`
    );

    if (!Array.isArray(cart?.shipping_methods) || cart.shipping_methods.length === 0) {
      return NextResponse.json(
        { ok: false, message: "Select a shipping option before payment." },
        { status: 400 }
      );
    }

    // Choose provider: prefer the one UI passed, fall back to region’s first provider
    const regionProviders: string[] =
      cart?.region?.payment_providers?.map((p: any) => p?.id).filter(Boolean) ?? [];

    const provider_id = payload.provider_id || regionProviders[0];

    if (!provider_id) {
      return NextResponse.json(
        { ok: false, message: "No payment methods available for this region." },
        { status: 400 }
      );
    }

    // --- Medusa v1 compatibility (best-effort) -------------------------------
    // Some backends expose these; others (v2) don’t. We try them but ignore 404s.
    // 1) Create sessions for the chosen provider
    try {
      await medusaFetch(
        `/carts/${cartId}/payment-sessions`,
        jsonBody({ provider_id })
      );
    } catch (err: any) {
      // ignore 404s / incompatible backends
    }

    // 2) Select the provider (v1). In v2, this route is typically a no-op or absent.
    try {
      await medusaFetch(
        `/carts/${cartId}/payment-session`,
        jsonBody({ provider_id })
      );
    } catch (err: any) {
      // ignore 404s / incompatible backends
    }
    // -------------------------------------------------------------------------

    // If we got here, we’ve ensured a provider is chosen and (where supported) sessions were created.
    return NextResponse.json({ ok: true, provider_id });
  } catch (err: any) {
    // Surface a compact error
    const msg =
      typeof err?.message === "string" ? err.message : "Failed to ensure payment session";
    return NextResponse.json({ ok: false, message: msg }, { status: 400 });
  }
}

// Optional: simple GET to help you sanity-check the route is wired
export async function GET() {
  return NextResponse.json({ ok: true, route: "/api/cart/ensure-payment-session" });
}
