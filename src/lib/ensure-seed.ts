import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

const ADMIN_EMAIL = "admin@saturn-social.de";
const ADMIN_USER = "saturn";
const ADMIN_PASS = "Jopo23%?06";

let running: Promise<{
  ok: boolean;
  users?: number;
  saturn?: boolean;
  error?: string;
}> | null = null;

export function ensureSeedAccounts() {
  if (!running) {
    running = doEnsure().finally(() => {
      setTimeout(() => {
        running = null;
      }, 10_000);
    });
  }
  return running;
}

async function doEnsure() {
  try {
    // 1) Always ensure @saturn exists with known password
    const hashedAdmin = await bcrypt.hash(ADMIN_PASS, 10);

    let saturn = await prisma.user.findFirst({
      where: {
        OR: [{ email: ADMIN_EMAIL }, { username: ADMIN_USER }],
      },
    });

    if (!saturn) {
      saturn = await prisma.user.create({
        data: {
          name: "Saturn",
          username: ADMIN_USER,
          email: ADMIN_EMAIL,
          password: hashedAdmin,
          verified: true,
          premium: true,
          isAdmin: true,
          bio: "Official Saturn account. Admin · Premium.",
          image:
            "https://api.dicebear.com/7.x/shapes/svg?seed=saturn&backgroundColor=e8a317",
        },
      });
    } else {
      await prisma.user.update({
        where: { id: saturn.id },
        data: {
          password: hashedAdmin,
          verified: true,
          premium: true,
          isAdmin: true,
          name: "Saturn",
          username: ADMIN_USER,
          email: ADMIN_EMAIL,
        },
      });
    }

    const hasPost = await prisma.post.findFirst({
      where: { authorId: saturn.id },
    });
    if (!hasPost) {
      await prisma.post.create({
        data: {
          content:
            "Welcome to Saturn 🪐 The rings are open. #Saturn #welcome",
          authorId: saturn.id,
        },
      });
    }

    // 2) Minimal suggested accounts (skip errors)
    const suggested = [
      ["elonmusk", "Elon Musk", "elon"],
      ["vercel", "Vercel", "vercel"],
      ["nextjs", "Next.js", "next"],
      ["github", "GitHub", "github"],
      ["openai", "OpenAI", "openai"],
      ["xai", "xAI", "xai"],
      ["nasa", "NASA", "nasa"],
    ] as const;

    const hashedBot = await bcrypt.hash("BotSaturn2026!", 8);

    for (const [username, name, seed] of suggested) {
      try {
        const exists = await prisma.user.findFirst({
          where: {
            OR: [{ username }, { email: `${username}@saturn.bot` }],
          },
        });
        if (exists) continue;
        const u = await prisma.user.create({
          data: {
            name,
            username,
            email: `${username}@saturn.bot`,
            password: hashedBot,
            verified: true,
            premium: true,
            image: `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`,
          },
        });
        await prisma.post.create({
          data: {
            content: `Hello from ${name} on Saturn 🪐 #Saturn`,
            authorId: u.id,
          },
        });
      } catch {
        // ignore single account failures
      }
    }

    const users = await prisma.user.count();
    return { ok: true, users, saturn: true };
  } catch (e: any) {
    console.error("ensureSeedAccounts failed:", e);
    return {
      ok: false,
      error: e?.message || String(e),
      saturn: false,
    };
  }
}
