import { redirect, notFound } from "next/navigation";
import { verifyCode } from "@/lib/share";

// Optional: add UTMs for analytics
function withParams(url: string, params: Record<string, string | undefined>) {
  const u = new URL(url, "http://dummy");
  Object.entries(params).forEach(([k, v]) => v && u.searchParams.set(k, v));
  return u.pathname + (u.search ? u.search : "");
}

export default async function ShareResolvePage({ params }: { params: { code: string } }) {
  const result = verifyCode(params.code);
  if (!result.ok) return notFound();

  const { s: slug, v: variantId, u: customerId } = result.payload;

  // This is where you could record the click in Medusa later (admin custom route)
  // await fetch(`${process.env.MEDUSA_BACKEND_URL}/admin/share/click`, { ... });

  // Redirect to the PDP with optional tracking params
  const path = withParams(`/products/${slug}`, {
    ref: "share",
    code: params.code,
    v: variantId,
    uid: customerId,
  });

  redirect(path);
}
