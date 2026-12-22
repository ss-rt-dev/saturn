import { NextResponse } from "next/server";
import { ensureSeedAccounts } from "@/lib/ensure-seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Ensures @saturn + suggested accounts exist.
 * Called automatically from the login page.
 */
export async function GET() {
  try {
    const result = await ensureSeedAccounts();
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Setup error:", error);
    return NextResponse.json(
      { ok: false, error: error?.message || "Setup failed" },
      { status: 500 }
    );
  }
}

export async function POST() {
  return GET();
}
