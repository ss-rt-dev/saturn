import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { userId: targetId, username } = await req.json();
    const followerId = (session.user as any).id as string;

    let followingId = targetId as string | undefined;
    if (!followingId && username) {
      const u = await prisma.user.findUnique({ where: { username } });
      if (!u) return NextResponse.json({ error: "User not found" }, { status: 404 });
      followingId = u.id;
    }

    if (!followingId) {
      return NextResponse.json({ error: "userId or username required" }, { status: 400 });
    }

    if (followingId === followerId) {
      return NextResponse.json({ error: "Cannot follow yourself" }, { status: 400 });
    }

    const existing = await prisma.follow.findUnique({
      where: {
        followerId_followingId: { followerId, followingId },
      },
    });

    if (existing) {
      await prisma.follow.delete({ where: { id: existing.id } });
      return NextResponse.json({ following: false });
    }

    await prisma.follow.create({
      data: { followerId, followingId },
    });

    try {
      await prisma.notification.create({
        data: {
          type: "follow",
          userId: followingId,
          actorId: followerId,
        },
      });
    } catch {
      // ignore
    }

    return NextResponse.json({ following: true });
  } catch (error) {
    console.error("Follow error:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
