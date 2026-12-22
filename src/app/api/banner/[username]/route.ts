import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    const user = await prisma.user.findUnique({
      where: { username: username.toLowerCase() },
      select: { banner: true },
    });

    if (!user?.banner) {
      return new NextResponse(null, { status: 404 });
    }

    const src = user.banner;

    if (src.startsWith("data:")) {
      const match = src.match(/^data:(image\/[\w+.-]+);base64,(.+)$/);
      if (!match) {
        return new NextResponse("Invalid image", { status: 500 });
      }
      const contentType = match[1];
      const buffer = Buffer.from(match[2], "base64");
      return new NextResponse(buffer, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
          "Content-Length": String(buffer.length),
        },
      });
    }

    if (src.startsWith("http")) {
      return NextResponse.redirect(src, 302);
    }

    return new NextResponse("No banner", { status: 404 });
  } catch (e) {
    console.error(e);
    return new NextResponse("Error", { status: 500 });
  }
}
