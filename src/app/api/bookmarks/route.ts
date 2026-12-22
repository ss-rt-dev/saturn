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

    const rows = await prisma.bookmark.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        post: {
          include: {
            author: {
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
            _count: { select: { likes: true, comments: true, reposts: true } },
            likes: { where: { userId }, select: { id: true } },
            reposts: { where: { userId }, select: { id: true } },
          },
        },
      },
      take: 50,
    });

    const posts = rows.map((r) => ({
      id: r.post.id,
      content: r.post.content,
      createdAt: r.post.createdAt,
      author: {
        id: r.post.author.id,
        name: r.post.author.name,
        username: r.post.author.username,
        verified: r.post.author.verified,
        premium: r.post.author.premium,
        image: r.post.author.image
          ? `/api/avatar/${r.post.author.username}?t=${r.post.author.updatedAt.getTime()}`
          : null,
      },
      _count: r.post._count,
      likedByMe: r.post.likes.length > 0,
      repostedByMe: r.post.reposts.length > 0,
    }));

    return NextResponse.json(posts);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = (session.user as any).id as string;
    const { postId } = await req.json();
    if (!postId) {
      return NextResponse.json({ error: "postId required" }, { status: 400 });
    }

    const existing = await prisma.bookmark.findUnique({
      where: { userId_postId: { userId, postId } },
    });

    if (existing) {
      await prisma.bookmark.delete({ where: { id: existing.id } });
      return NextResponse.json({ bookmarked: false });
    }

    await prisma.bookmark.create({ data: { userId, postId } });
    return NextResponse.json({ bookmarked: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
