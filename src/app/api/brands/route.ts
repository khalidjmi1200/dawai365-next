import { NextResponse } from "next/server";
import { fetchStoreJSON } from "@/lib/medusa-server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await fetchStoreJSON("/brands");
    const brands = Array.isArray(data) ? data : (data?.brands || []);
    return NextResponse.json({ brands });
  } catch (error) {
    console.error("Failed to fetch brands:", error);
    return NextResponse.json({ brands: [] });
  }
}