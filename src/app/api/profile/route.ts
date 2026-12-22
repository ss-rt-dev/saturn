import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { bio, image, name, followUsernames } = body;
    const userId = (session.user as any).id as string;

    const data: { bio?: string; image?: string; name?: string } = {};
    if (typeof bio === "string") data.bio = bio.slice(0, 160);
    if (typeof image === "string") data.image = image;
    if (typeof name === "string" && name.trim()) data.name = name.trim().slice(0, 50);

    if (Object.keys(data).length > 0) {
      await prisma.user.update({
        where: { id: userId },
        data,
      });
    }

    if (Array.isArray(followUsernames) && followUsernames.length > 0) {
      const users = await prisma.user.findMany({
        where: { username: { in: followUsernames } },
        select: { id: true },
      });

      for (const u of users) {
        if (u.id === userId) continue;
        try {
          await prisma.follow.upsert({
            where: {
              followerId_followingId: {
                followerId: userId,
                followingId: u.id,
              },
            },
            create: {
              followerId: userId,
              followingId: u.id,
            },
            update: {},
          });
        } catch {
          // ignore
        }
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
