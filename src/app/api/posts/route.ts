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
};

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
      ...p,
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
      { ...post, likedByMe: false },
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
