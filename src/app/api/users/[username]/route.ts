import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    const session = await getServerSession(authOptions);
    const meId = (session?.user as any)?.id as string | undefined;

    const user = await prisma.user.findUnique({
      where: { username: username.toLowerCase() },
      select: {
        id: true,
        name: true,
        username: true,
        image: true,
        banner: true,
        bio: true,
        verified: true,
        createdAt: true,
        _count: {
          select: {
            followers: true,
            following: true,
            posts: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let isFollowing = false;
    if (meId && meId !== user.id) {
      const f = await prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: meId,
            followingId: user.id,
          },
        },
      });
      isFollowing = !!f;
    }

    const posts = await prisma.post.findMany({
      where: { authorId: user.id },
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
      take: 50,
    });

    const postsWithLiked = posts.map((p) => ({
      ...p,
      likedByMe: meId ? p.likes.some((l) => l.userId === meId) : false,
    }));

    return NextResponse.json({
      user: { ...user, isFollowing, isMe: meId === user.id },
      posts: postsWithLiked,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
