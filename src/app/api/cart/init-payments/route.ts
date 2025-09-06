// // src/app/api/cart/init-payments/route.ts
// import { NextResponse } from "next/server";
// import { cookies } from "next/headers";
// import {
//   MEDUSA_STORE_URL,
//   MEDUSA_PUBLISHABLE_KEY,
//   CART_COOKIE_NAME,
//   MEDUSA_DEFAULT_PROVIDER_ID,
// } from "@/lib/env";

// export const dynamic = "force-dynamic";

// export async function POST(req: Request) {
//   try {
//     if (!MEDUSA_STORE_URL || !MEDUSA_PUBLISHABLE_KEY) {
//       console.error("[init-payments] Missing Medusa env", {
//         MEDUSA_STORE_URL,
//         MEDUSA_PUBLISHABLE_KEY: !!MEDUSA_PUBLISHABLE_KEY,
//       });
//       return NextResponse.json({ message: "Missing Medusa env" }, { status: 500 });
//     }

//     const jar = await cookies();
//     const cartId = jar.get(CART_COOKIE_NAME)?.value;
//     if (!cartId) {
//       console.warn("[init-payments] No cart cookie");
//       return NextResponse.json({ message: "No cart_id cookie" }, { status: 400 });
//     }

//     // Optional: allow client to pass a provider override
//     const { provider_id }: { provider_id?: string } = await req.json().catch(() => ({}));

//     const headers = {
//       "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
//       "content-type": "application/json",
//     };

//     // ---- Try Medusa v1: /store/carts/:id/payment-sessions -------------------
//     const v1Url = `${MEDUSA_STORE_URL}/carts/${encodeURIComponent(cartId)}/payment-sessions`;
//     console.log("[init-payments] try v1 → POST %s", v1Url);
//     const v1Res = await fetch(v1Url, { method: "POST", headers, cache: "no-store" });
//     const v1Text = await v1Res.text();
//     console.log("[init-payments] v1 ← %d %s", v1Res.status, v1Text.slice(0, 400));

//     if (v1Res.ok) {
//       // Sessions created on the cart (v1 backends)
//       return NextResponse.json({ mode: "cart", result: safeJson(v1Text) }, { status: 200 });
//     }
//     if (v1Res.status !== 404) {
//       // Some other v1 error — surface it
//       return NextResponse.json(
//         { mode: "cart", message: `medusa error ${v1Res.status}`, details: v1Text },
//         { status: v1Res.status }
//       );
//     }

//     // ---- Medusa v2: Payment Collections flow --------------------------------
//     // 1) Create a payment collection for this cart
//     const pcCreateUrl = `${MEDUSA_STORE_URL}/payment-collections`;
//     console.log("[init-payments] v2 create → POST %s { cart_id }", pcCreateUrl);
//     const pcRes = await fetch(pcCreateUrl, {
//       method: "POST",
//       headers,
//       body: JSON.stringify({ cart_id: cartId }),
//       cache: "no-store",
//     });
//     const pcText = await pcRes.text();
//     console.log("[init-payments] v2 create ← %d %s", pcRes.status, pcText.slice(0, 400));
//     if (!pcRes.ok) {
//       return NextResponse.json(
//         { mode: "collection", message: `medusa error ${pcRes.status}`, details: pcText },
//         { status: pcRes.status }
//       );
//     }

//     const pcJson = safeJson(pcText);
//     const paymentCollectionId = pcJson?.payment_collection?.id ?? pcJson?.id;
//     if (!paymentCollectionId) {
//       return NextResponse.json(
//         { mode: "collection", message: "Payment collection created but no id returned" },
//         { status: 500 }
//       );
//     }

//     // 2) Choose provider (client override → env default → system default)
//     const chosenProvider =
//       provider_id || MEDUSA_DEFAULT_PROVIDER_ID || "pp_system_default";
//     console.log("[init-payments] v2 provider:", chosenProvider);

//     // 3) Initialize a session on the collection
//     const initUrl = `${MEDUSA_STORE_URL}/payment-collections/${paymentCollectionId}/payment-sessions`;
//     console.log("[init-payments] v2 init → POST %s", initUrl);
//     const initRes = await fetch(initUrl, {
//       method: "POST",
//       headers,
//       body: JSON.stringify({ provider_id: chosenProvider }),
//       cache: "no-store",
//     });
//     const initText = await initRes.text();
//     console.log("[init-payments] v2 init ← %d %s", initRes.status, initText.slice(0, 400));
//     if (!initRes.ok) {
//       return NextResponse.json(
//         { mode: "collection", message: `medusa error ${initRes.status}`, details: initText },
//         { status: initRes.status }
//       );
//     }

//     return NextResponse.json(
//       {
//         mode: "collection",
//         payment_collection_id: paymentCollectionId,
//         provider_id: chosenProvider,
//         result: safeJson(initText),
//       },
//       { status: 200 }
//     );
//   } catch (e: any) {
//     console.error("[init-payments] Exception:", e);
//     return NextResponse.json(
//       { message: e?.message || "Unexpected error" },
//       { status: 500 }
//     );
//   }
// }

// function safeJson(text: string) {
//   try {
//     return JSON.parse(text);
//   } catch {
//     return null;
//   }
// }
