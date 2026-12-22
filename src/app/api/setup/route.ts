import { NextResponse } from "next/server";
import { ensureSeedAccounts } from "@/lib/ensure-seed";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET() {
  try {
    // First: make sure tables exist (lightweight)
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch (e: any) {
      return NextResponse.json(
        {
          ok: false,
          error: e?.message || "DB not reachable",
          hint: "Set DATABASE_URL to the POOLED connection string (with -pooler in host). Wait 1–2 min if connections are exhausted.",
        },
        { status: 500 }
      );
    }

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
        hint: "Too many connections? Wait 2 minutes, use the pooler URL, then retry /api/setup once.",
      },
      { status: 500 }
    );
  }
}

export async function POST() {
  return GET();
}
