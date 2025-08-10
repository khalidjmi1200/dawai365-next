import { NextResponse } from "next/server";
// Update the import path to the correct relative path if '@/data/store-settings' does not exist
import { STORE_SETTINGS } from "../../data/store-settings";

export async function GET() {
  // In production, fetch this from your CMS / Medusa custom fields / DB.
  return NextResponse.json(STORE_SETTINGS);
}