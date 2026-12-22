import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = (session.user as any).id as string;

    const items = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        actor: {
          select: {
            id: true,
            name: true,
            username: true,
            image: true,
            verified: true,
            premium: true,
            updatedAt: true,
          },
        },
        post: { select: { id: true, content: true } },
      },
    });

    const mapped = items.map((n) => ({
      id: n.id,
      type: n.type,
      read: n.read,
      message: n.message,
      createdAt: n.createdAt,
      post: n.post,
      actor: n.actor
        ? {
            id: n.actor.id,
            name: n.actor.name,
            username: n.actor.username,
            verified: n.actor.verified,
            premium: n.actor.premium,
            image: n.actor.image
              ? `/api/avatar/${n.actor.username}?t=${n.actor.updatedAt.getTime()}`
              : null,
          }
        : null,
    }));

    return NextResponse.json({ notifications: mapped });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function PATCH() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = (session.user as any).id as string;
    await prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
