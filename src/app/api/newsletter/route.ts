import { NextRequest, NextResponse } from "next/server";
import { MEDUSA_STORE_URL, MEDUSA_PUBLISHABLE_KEY } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const email = formData.get("email") as string;

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Valid email required" }, { status: 400 });
    }

    // Call Medusa newsletter subscribe endpoint
    const response = await fetch(`${MEDUSA_STORE_URL}/newsletter/subscribe`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json({ error: data.message || "Subscription failed" }, { status: response.status });
    }

    return NextResponse.json({ message: data.message || "Successfully subscribed!" });
  } catch (error) {
    console.error("Newsletter signup error:", error);
    return NextResponse.json({ error: "Subscription failed" }, { status: 500 });
  }
}