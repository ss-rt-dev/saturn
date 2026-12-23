import { NextResponse } from "next/server";
import { ensureSeedAccounts } from "@/lib/ensure-seed";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET() {
  try {
    const hasUrl =
      process.env.DATABASE_URL ||
      Object.keys(process.env).some(
        (k) =>
          k.toUpperCase().replace(/-/g, "_").startsWith("SATURN") &&
          typeof process.env[k] === "string" &&
          process.env[k]!.startsWith("postgres")
      );

    if (!hasUrl) {
      return NextResponse.json(
        {
          ok: false,
          error: "Keine Datenbank-URL gefunden",
          hint: "In Vercel eine SATURN_DB / SATURN_POSTGRES Variable mit Pooler-URL setzen, dann Redeploy.",
        },
        { status: 500 }
      );
    }

    try {
      await prisma.user.findFirst({ select: { id: true } });
    } catch (e: any) {
      const msg = e?.message || String(e);
      if (/does not exist|P2021|relation/i.test(msg)) {
        return NextResponse.json(
          {
            ok: false,
            error: "Tabellen fehlen noch",
            hint: "Redeploy auslösen – beim Build läuft prisma db push. Danach erneut 'Datenbank vorbereiten' klicken.",
          },
          { status: 500 }
        );
      }
      if (/too many connections/i.test(msg)) {
        return NextResponse.json(
          {
            ok: false,
            error: msg,
            hint: "Pooler-URL nutzen, 2 Min warten, einmal retry.",
          },
          { status: 500 }
        );
      }
      return NextResponse.json(
        {
          ok: false,
          error: msg,
          hint: "SATURN_DB* Pooler-URL in Vercel prüfen und Redeploy.",
        },
        { status: 500 }
      );
    }

    const result = await ensureSeedAccounts();
    if (!result.ok) {
      return NextResponse.json(
        {
          ok: false,
          users: result.users,
          created: result.created,
          saturn: result.saturn,
          error: result.error || "Seed fehlgeschlagen",
          hint: "Redeploy (db push) und SATURN_DB Pooler-URL prüfen.",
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
        hint: "Redeploy und Pooler-URL prüfen.",
      },
      { status: 500 }
    );
  }
}

export async function POST() {
  return GET();
}
