import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const SATURN_FOLLOWERS_DISPLAY = 1_400_000;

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
        affiliation: true,
        verifiedColor: true,
        verified: true,
        premium: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            followers: true,
            following: true,
            posts: true,
            likes: true,
            reposts: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Total likes / reposts received on their posts
    const [likesOnPosts, repostsOnPosts] = await Promise.all([
      prisma.like.count({ where: { post: { authorId: user.id } } }),
      prisma.repost.count({ where: { post: { authorId: user.id } } }),
    ]);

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
            premium: true,
            verifiedColor: true,
            affiliation: true,
            updatedAt: true,
          },
        },
        likes: true,
        _count: { select: { likes: true, comments: true, reposts: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    const t = user.updatedAt.getTime();
    const postsWithLiked = posts.map((p) => ({
      id: p.id,
      content: p.content,
      createdAt: p.createdAt,
      author: {
        id: p.author.id,
        name: p.author.name,
        username: p.author.username,
        verified: p.author.verified,
        premium: p.author.premium,
        verifiedColor: p.author.verifiedColor,
        affiliation: p.author.affiliation,
        image: p.author.image
          ? `/api/avatar/${p.author.username}?t=${p.author.updatedAt.getTime()}`
          : null,
      },
      _count: p._count,
      likedByMe: meId ? p.likes.some((l) => l.userId === meId) : false,
    }));

    const followersCount =
      user.username === "saturn"
        ? SATURN_FOLLOWERS_DISPLAY
        : user._count.followers;

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        image: user.image ? `/api/avatar/${user.username}?t=${t}` : null,
        banner: user.banner ? `/api/banner/${user.username}?t=${t}` : null,
        bio: user.bio,
        affiliation: user.affiliation,
        verifiedColor: user.verifiedColor,
        verified: user.verified,
        premium: user.premium,
        createdAt: user.createdAt,
        _count: {
          followers: followersCount,
          following: user._count.following,
          posts: user._count.posts,
          likes: likesOnPosts,
          reposts: repostsOnPosts,
        },
        isFollowing,
        isMe: meId === user.id,
      },
      posts: postsWithLiked,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
