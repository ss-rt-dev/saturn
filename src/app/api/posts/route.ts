import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { linkHashtags, notifyMentions } from "@/lib/hashtags";

const authorSelect = {
  id: true,
  name: true,
  username: true,
  image: true,
  verified: true,
  premium: true,
  updatedAt: true,
};

function mapAuthor(author: {
  id: string;
  name: string | null;
  username: string;
  image: string | null;
  verified: boolean;
  premium: boolean;
  updatedAt: Date;
}) {
  return {
    id: author.id,
    name: author.name,
    username: author.username,
    verified: author.verified,
    premium: author.premium,
    image: author.image
      ? `/api/avatar/${author.username}?t=${author.updatedAt.getTime()}`
      : null,
  };
}

const MAX_POST_IMAGE = 220_000;

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const meId = (session?.user as any)?.id as string | undefined;

    const posts = await prisma.post.findMany({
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

    const mapped = posts.map((p) => ({
      id: p.id,
      content: p.content,
      image: p.image,
      createdAt: p.createdAt,
      author: mapAuthor(p.author),
      _count: p._count,
      likedByMe: meId ? (p.likes as any[]).length > 0 : false,
      repostedByMe: meId ? (p.reposts as any[]).length > 0 : false,
    }));

    return NextResponse.json(mapped);
  } catch (error) {
    console.error("Error fetching posts:", error);
    return NextResponse.json(
      { error: "Failed to fetch posts" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { content, image } = body;
    const authorId = (session.user as any).id as string;

    const text = typeof content === "string" ? content.trim() : "";
    if (!text && !image) {
      return NextResponse.json(
        { error: "Content or image required" },
        { status: 400 }
      );
    }

    if (text.length > 400) {
      return NextResponse.json(
        { error: "Post too long" },
        { status: 400 }
      );
    }

    let imageData: string | undefined;
    if (typeof image === "string" && image.startsWith("data:image/")) {
      if (image.length > MAX_POST_IMAGE) {
        return NextResponse.json(
          { error: "Bild zu groß – bitte kleineres wählen" },
          { status: 400 }
        );
      }
      imageData = image;
    }

    const post = await prisma.post.create({
      data: {
        content: text || " ",
        image: imageData,
        authorId,
      },
      include: {
        author: { select: authorSelect },
        _count: { select: { likes: true, comments: true, reposts: true } },
      },
    });

    // Hashtags + mentions (non-blocking for response shape)
    try {
      await linkHashtags(post.id, post.content);
      await notifyMentions(post.content, authorId, post.id);
    } catch (e) {
      console.error("Hashtag/mention processing:", e);
    }

    return NextResponse.json(
      {
        id: post.id,
        content: post.content,
        image: post.image,
        createdAt: post.createdAt,
        author: mapAuthor(post.author),
        _count: post._count,
        likedByMe: false,
        repostedByMe: false,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating post:", error);
    return NextResponse.json(
      { error: "Failed to create post" },
      { status: 500 }
    );
  }
}
