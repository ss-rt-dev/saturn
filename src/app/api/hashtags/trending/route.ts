import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const tags = await prisma.hashtag.findMany({
      orderBy: { count: "desc" },
      take: 20,
      select: { tag: true, count: true },
    });
    return NextResponse.json({ tags });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ tags: [] });
  }
}
