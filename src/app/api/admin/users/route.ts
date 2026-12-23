import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  const me = await prisma.user.findUnique({
    where: { id: (session.user as any).id },
    select: { id: true, isAdmin: true, username: true },
  });
  if (!me?.isAdmin && me?.username !== "saturn") return null;
  return me;
}

export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        verified: true,
        premium: true,
        isAdmin: true,
        affiliation: true,
        createdAt: true,
        _count: { select: { posts: true, followers: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    return NextResponse.json({ users });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { username, userId, premium, verified, isAdmin, affiliation } = body;

    let id = userId as string | undefined;
    if (!id && username) {
      const u = await prisma.user.findUnique({
        where: { username: String(username).toLowerCase() },
      });
      if (!u) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }
      id = u.id;
    }
    if (!id) {
      return NextResponse.json(
        { error: "username or userId required" },
        { status: 400 }
      );
    }

    const data: {
      premium?: boolean;
      verified?: boolean;
      isAdmin?: boolean;
      affiliation?: string | null;
    } = {};
    if (typeof premium === "boolean") data.premium = premium;
    if (typeof verified === "boolean") data.verified = verified;
    if (typeof isAdmin === "boolean") {
      if (id === admin.id && isAdmin === false) {
        return NextResponse.json(
          { error: "Du kannst dir selbst Admin nicht entziehen" },
          { status: 400 }
        );
      }
      data.isAdmin = isAdmin;
    }
    if (affiliation === null || typeof affiliation === "string") {
      data.affiliation = affiliation
        ? String(affiliation).toLowerCase().replace(/^@/, "")
        : null;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        username: true,
        name: true,
        premium: true,
        verified: true,
        isAdmin: true,
        affiliation: true,
      },
    });

    if (data.premium === true || data.verified === true) {
      try {
        await prisma.notification.create({
          data: {
            type: "system",
            userId: id,
            actorId: admin.id,
            message: data.premium
              ? "Dir wurde Saturn Premium freigeschaltet ✨"
              : "Dein Account wurde verifiziert ✓",
          },
        });
      } catch {
        // ignore
      }
    }

    return NextResponse.json({ ok: true, user: updated });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
