import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    const user = await prisma.user.findUnique({
      where: { username: username.toLowerCase() },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const follows = await prisma.follow.findMany({
      where: { followingId: user.id },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        follower: {
          select: {
            id: true,
            name: true,
            username: true,
            image: true,
            bio: true,
            verified: true,
            updatedAt: true,
          },
        },
      },
    });

    const users = follows.map((f) => ({
      id: f.follower.id,
      name: f.follower.name,
      username: f.follower.username,
      bio: f.follower.bio,
      verified: f.follower.verified,
      image: f.follower.image
        ? `/api/avatar/${f.follower.username}?t=${f.follower.updatedAt.getTime()}`
        : null,
    }));

    return NextResponse.json({ users });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
