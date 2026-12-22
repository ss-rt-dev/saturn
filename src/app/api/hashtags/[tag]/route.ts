import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ tag: string }> }
) {
  try {
    const { tag: raw } = await params;
    const tag = decodeURIComponent(raw).toLowerCase().replace(/^#/, "");
    if (!tag) {
      return NextResponse.json({ error: "Tag required" }, { status: 400 });
    }

    const session = await getServerSession(authOptions);
    const meId = (session?.user as any)?.id as string | undefined;

    const hashtag = await prisma.hashtag.findUnique({
      where: { tag },
    });

    // Also find posts by content match (older posts before indexing)
    const posts = await prisma.post.findMany({
      where: {
        OR: [
          hashtag
            ? { hashtags: { some: { hashtagId: hashtag.id } } }
            : undefined,
          { content: { contains: `#${tag}`, mode: "insensitive" } },
        ].filter(Boolean) as any,
      },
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
        likes: meId ? { where: { userId: meId }, select: { id: true } } : false,
        _count: { select: { likes: true, comments: true, reposts: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    const mapped = posts.map((p) => ({
      id: p.id,
      content: p.content,
      image: p.image,
      createdAt: p.createdAt,
      author: {
        id: p.author.id,
        name: p.author.name,
        username: p.author.username,
        verified: p.author.verified,
        premium: p.author.premium,
        image: p.author.image
          ? `/api/avatar/${p.author.username}?t=${p.author.updatedAt.getTime()}`
          : null,
      },
      _count: p._count,
      likedByMe: meId ? (p.likes as any[]).length > 0 : false,
    }));

    return NextResponse.json({
      tag,
      count: hashtag?.count ?? mapped.length,
      posts: mapped,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
