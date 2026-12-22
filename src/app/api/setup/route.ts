import { NextResponse } from "next/server";
import { ensureSeedAccounts } from "@/lib/ensure-seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Creates official + human-looking accounts if missing.
 * Call ONCE after deploy. Do not spam – uses the DB connection pool.
 */
export async function GET() {
  try {
    const result = await ensureSeedAccounts();
    if (!result.ok) {
      const msg = result.error || "Setup failed";
      const tooMany = /too many connections/i.test(msg);
      return NextResponse.json(
        {
          ...result,
          hint: tooMany
            ? "Deine DATABASE_URL nutzt vermutlich die Role prisma_migration (Limit ~1–5). In Vercel/Neon die POOLED App-URL setzen (Host oft mit -pooler, User NICHT prisma_migration). 3 Min warten, dann EINMAL /api/setup."
            : "Check DATABASE_URL. Run npx prisma db push once when connections are free.",
        },
        { status: 500 }
      );
    }
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Setup error:", error);
    return NextResponse.json(
      {
        ok: false,
        error: error?.message || "Setup failed",
        hint: "Use pooled DATABASE_URL, wait for free connections, retry once.",
      },
      { status: 500 }
    );
  }
}

export async function POST() {
  return GET();
}
