import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const SATURN_FOLLOWERS_DISPLAY = 1_400_000;

function mapAuthor(a: any) {
  return {
    id: a.id,
    name: a.name,
    username: a.username,
    verified: a.verified,
    premium: a.premium,
    verifiedColor: a.verifiedColor,
    affiliation: a.affiliation,
    image: a.image
      ? `/api/avatar/${a.username}?t=${a.updatedAt.getTime()}`
      : null,
  };
}

const authorSelect = {
  id: true,
  name: true,
  username: true,
  image: true,
  verified: true,
  premium: true,
  verifiedColor: true,
  affiliation: true,
  updatedAt: true,
};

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
        author: { select: authorSelect },
        likes: meId ? { where: { userId: meId }, select: { id: true } } : false,
        reposts: meId
          ? { where: { userId: meId }, select: { id: true } }
          : false,
        _count: { select: { likes: true, comments: true, reposts: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    const userReposts = await prisma.repost.findMany({
      where: { userId: user.id },
      include: {
        post: {
          include: {
            author: { select: authorSelect },
            likes: meId
              ? { where: { userId: meId }, select: { id: true } }
              : false,
            reposts: meId
              ? { where: { userId: meId }, select: { id: true } }
              : false,
            _count: { select: { likes: true, comments: true, reposts: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    const t = user.updatedAt.getTime();

    const postsMapped = posts.map((p) => ({
      id: p.id,
      content: p.content,
      image: p.image,
      createdAt: p.createdAt,
      author: mapAuthor(p.author),
      _count: p._count,
      likedByMe: meId ? (p.likes as any[]).length > 0 : false,
      repostedByMe: meId ? (p.reposts as any[]).length > 0 : false,
    }));

    const repostsMapped = userReposts
      .filter((r) => r.post)
      .map((r) => ({
        id: r.post.id,
        content: r.post.content,
        image: r.post.image,
        createdAt: r.post.createdAt,
        repostedAt: r.createdAt,
        isRepost: true,
        author: mapAuthor(r.post.author),
        _count: r.post._count,
        likedByMe: meId ? (r.post.likes as any[]).length > 0 : false,
        repostedByMe: meId ? (r.post.reposts as any[]).length > 0 : false,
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
          reposts: user._count.reposts,
        },
        isFollowing,
        isMe: meId === user.id,
      },
      posts: postsMapped,
      reposts: repostsMapped,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
