import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, username, email, password } = body;

    if (!name || !username || !email || !password) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    const dbUrl =
      process.env.DATABASE_URL ||
      process.env.SATURN_POSTGRES_URL ||
      process.env.SATURN_POSTGRES_URL_NON_POOLING;

    if (!dbUrl) {
      return NextResponse.json(
        {
          error:
            "Database not configured. Set DATABASE_URL or SATURN_POSTGRES_URL in Vercel.",
        },
        { status: 500 }
      );
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email or username already exists" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name,
        username: username.toLowerCase().replace(/[^a-z0-9_]/g, ""),
        email,
        password: hashedPassword,
        image: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
      },
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          username: user.username,
          email: user.email,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Registration error:", error);

    if (error?.code === "P1001" || error?.code === "P1000") {
      return NextResponse.json(
        { error: "Cannot connect to database. Check DATABASE_URL / SATURN_POSTGRES_URL." },
        { status: 500 }
      );
    }
    if (error?.code === "P2021" || error?.message?.includes("does not exist")) {
      return NextResponse.json(
        {
          error:
            "Database tables missing. Run: npx prisma db push (with your Postgres URL)",
        },
        { status: 500 }
      );
    }
    if (error?.code === "P2002") {
      return NextResponse.json(
        { error: "Email or username already exists" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error?.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
