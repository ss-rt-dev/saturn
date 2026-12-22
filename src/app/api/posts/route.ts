import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const authorSelect = {
  id: true,
  name: true,
  username: true,
  image: true,
  verified: true,
  updatedAt: true,
};

function mapAuthor(author: {
  id: string;
  name: string | null;
  username: string;
  image: string | null;
  verified: boolean;
  updatedAt: Date;
}) {
  return {
    id: author.id,
    name: author.name,
    username: author.username,
    verified: author.verified,
    // never send base64 in list responses
    image: author.image
      ? `/api/avatar/${author.username}?t=${author.updatedAt.getTime()}`
      : null,
  };
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const meId = (session?.user as any)?.id as string | undefined;

    const posts = await prisma.post.findMany({
      include: {
        author: { select: authorSelect },
        likes: true,
        _count: { select: { likes: true, comments: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    const mapped = posts.map((p) => ({
      id: p.id,
      content: p.content,
      createdAt: p.createdAt,
      author: mapAuthor(p.author),
      _count: p._count,
      likedByMe: meId ? p.likes.some((l) => l.userId === meId) : false,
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
    const { content } = body;

    if (!content || content.trim().length === 0) {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 }
      );
    }

    if (content.length > 280) {
      return NextResponse.json(
        { error: "Post cannot exceed 280 characters" },
        { status: 400 }
      );
    }

    const post = await prisma.post.create({
      data: {
        content: content.trim(),
        authorId: (session.user as any).id,
      },
      include: {
        author: { select: authorSelect },
        likes: true,
        _count: { select: { likes: true, comments: true } },
      },
    });

    return NextResponse.json(
      {
        id: post.id,
        content: post.content,
        createdAt: post.createdAt,
        author: mapAuthor(post.author),
        _count: post._count,
        likedByMe: false,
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
