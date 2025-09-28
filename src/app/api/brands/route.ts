import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_MEDUSA_API_URL}/brands`, {
      headers: {
        'x-publishable-api-key': process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY!,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch brands');
    }
    
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Failed to fetch brands:", error);
    return NextResponse.json({ brands: [] });
  }
}