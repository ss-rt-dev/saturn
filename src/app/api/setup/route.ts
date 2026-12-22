import { NextResponse } from "next/server";
import { ensureSeedAccounts } from "@/lib/ensure-seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const result = await ensureSeedAccounts();
    if (!result.ok) {
      return NextResponse.json(result, { status: 500 });
    }
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Setup error:", error);
    return NextResponse.json(
      {
        ok: false,
        error: error?.message || "Setup failed",
        hint: "Check DATABASE_URL / SATURN_POSTGRES_URL on Vercel",
      },
      { status: 500 }
    );
  }
}

export async function POST() {
  return GET();
}
