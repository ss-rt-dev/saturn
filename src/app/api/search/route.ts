import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim();

    if (!q || q.length < 1) {
      return NextResponse.json({ users: [], posts: [], hashtags: [] });
    }

    // Hashtag search: #foo or plain foo matching tags
    const tagQuery = q.replace(/^#/, "").toLowerCase();
    const hashtags = await prisma.hashtag.findMany({
      where: { tag: { contains: tagQuery, mode: "insensitive" } },
      orderBy: { count: "desc" },
      take: 15,
      select: { tag: true, count: true },
    });

    const users = await prisma.user.findMany({
      where: {
        OR: [
          { username: { contains: q.replace(/^@/, ""), mode: "insensitive" } },
          { name: { contains: q.replace(/^@/, ""), mode: "insensitive" } },
        ],
      },
      select: {
        id: true,
        name: true,
        username: true,
        image: true,
        bio: true,
        verified: true,
        _count: { select: { followers: true } },
      },
      take: 20,
    });

    const posts = await prisma.post.findMany({
      where: {
        content: { contains: q, mode: "insensitive" },
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            username: true,
            image: true,
            verified: true,
          },
        },
        likes: true,
        _count: { select: { likes: true, comments: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    return NextResponse.json({ users, posts, hashtags });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
