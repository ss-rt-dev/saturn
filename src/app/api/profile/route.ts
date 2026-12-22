import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const MAX_DATA_URL = 220_000;

function isOkDataUrl(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.startsWith("data:image/") &&
    value.length <= MAX_DATA_URL
  );
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Nicht angemeldet" }, { status: 401 });
    }

    const body = await req.json();
    const {
      bio,
      image,
      banner,
      name,
      followUsernames,
      affiliation,
      verifiedColor,
    } = body;
    const userId = (session.user as any).id as string;
    const isPremium = !!(session.user as any).premium;
    const isVerified = !!(session.user as any).verified;

    const data: {
      bio?: string;
      image?: string;
      banner?: string | null;
      name?: string;
      affiliation?: string | null;
      verifiedColor?: string | null;
    } = {};

    if (typeof bio === "string") data.bio = bio.slice(0, 160);
    if (typeof name === "string" && name.trim()) {
      data.name = name.trim().slice(0, 50);
    }

    // Affiliation: any user can set "Teil von @xyz"
    if (affiliation !== undefined) {
      if (affiliation === null || affiliation === "") {
        data.affiliation = null;
      } else if (typeof affiliation === "string") {
        data.affiliation = affiliation
          .trim()
          .replace(/^@/, "")
          .toLowerCase()
          .slice(0, 30);
      }
    }

    // Verified color: only premium + verified
    if (verifiedColor !== undefined) {
      if (!isPremium && !isVerified) {
        // ignore
      } else if (verifiedColor === null || verifiedColor === "") {
        data.verifiedColor = null;
      } else if (
        typeof verifiedColor === "string" &&
        /^#[0-9a-fA-F]{3,8}$/.test(verifiedColor)
      ) {
        data.verifiedColor = verifiedColor;
      }
    }

    if (image !== undefined && image !== null && image !== "") {
      if (isOkDataUrl(image)) {
        data.image = image;
      } else if (typeof image === "string" && image.startsWith("/api/avatar")) {
        // keep
      } else if (typeof image === "string" && image.startsWith("http")) {
        if (image.length < 500) data.image = image;
      } else {
        return NextResponse.json(
          { error: "Profilbild zu groß oder ungültig." },
          { status: 400 }
        );
      }
    }

    if (banner === null) {
      data.banner = null;
    } else if (banner !== undefined && banner !== "") {
      if (isOkDataUrl(banner)) {
        data.banner = banner;
      } else if (typeof banner === "string" && banner.startsWith("/api/banner")) {
        // keep
      } else if (
        typeof banner === "string" &&
        banner.startsWith("http") &&
        banner.length < 500
      ) {
        data.banner = banner;
      } else {
        return NextResponse.json(
          { error: "Banner zu groß oder ungültig." },
          { status: 400 }
        );
      }
    }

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

    const updated = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        username: true,
        name: true,
        image: true,
        banner: true,
        bio: true,
        affiliation: true,
        verifiedColor: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      ok: true,
      user: {
        ...updated,
        image: updated?.image
          ? `/api/avatar/${updated.username}?t=${updated.updatedAt.getTime()}`
          : null,
        banner: updated?.banner
          ? `/api/banner/${updated.username}?t=${updated.updatedAt.getTime()}`
          : null,
      },
    });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { error: "Profil konnte nicht gespeichert werden" },
      { status: 500 }
    );
  }
}
