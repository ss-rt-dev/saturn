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

    const { postId } = await req.json();
    if (!postId) {
      return NextResponse.json({ error: "postId required" }, { status: 400 });
    }

    const userId = (session.user as any).id as string;

    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true, authorId: true },
    });
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const existing = await prisma.repost.findUnique({
      where: { userId_postId: { userId, postId } },
    });

    if (existing) {
      await prisma.repost.delete({ where: { id: existing.id } });
      const count = await prisma.repost.count({ where: { postId } });
      return NextResponse.json({ reposted: false, count });
    }

    await prisma.repost.create({ data: { userId, postId } });

    // notify original author (if not self)
    if (post.authorId !== userId) {
      try {
        await prisma.notification.create({
          data: {
            type: "repost",
            userId: post.authorId,
            actorId: userId,
            postId,
          },
        });
      } catch {
        // ignore
      }
    }

    const count = await prisma.repost.count({ where: { postId } });
    return NextResponse.json({ reposted: true, count });
  } catch (error) {
    console.error("Repost error:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
