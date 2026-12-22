import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

const ADMIN_EMAIL = "admin@saturn-social.de";
const ADMIN_USER = "saturn";
const ADMIN_PASS = "Jopo23%?06";
const BOT_PASS = "BotSaturn2026!";

const ACCOUNTS: {
  username: string;
  name: string;
  email: string;
  bio: string;
  verified: boolean;
  premium: boolean;
  isAdmin?: boolean;
  affiliation?: string | null;
  verifiedColor?: string | null;
  image: string;
  post: string;
}[] = [
  {
    username: "saturn",
    name: "Saturn",
    email: ADMIN_EMAIL,
    bio: "Official Saturn account. Admin · Premium.",
    verified: true,
    premium: true,
    isAdmin: true,
    verifiedColor: "#e8a317",
    image:
      "https://api.dicebear.com/7.x/shapes/svg?seed=saturn&backgroundColor=e8a317",
    post: "Welcome to Saturn 🪐 The rings are open. #Saturn #welcome",
  },
  {
    username: "elonmusk",
    name: "Elon Musk",
    email: "elonmusk@saturn.bot",
    bio: "Mars & cars",
    verified: true,
    premium: true,
    affiliation: "saturn",
    verifiedColor: "#1d9bf0",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=elon",
    post: "The rings of Saturn look better every day. #space",
  },
  {
    username: "vercel",
    name: "Vercel",
    email: "vercel@saturn.bot",
    bio: "Develop. Preview. Ship.",
    verified: true,
    premium: true,
    affiliation: "saturn",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=vercel",
    post: "Ship faster. Deploy to the edge. #webdev",
  },
  {
    username: "nextjs",
    name: "Next.js",
    email: "nextjs@saturn.bot",
    bio: "The React Framework",
    verified: true,
    premium: true,
    affiliation: "saturn",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=next",
    post: "App Router + Server Components = 🚀 #nextjs",
  },
  {
    username: "github",
    name: "GitHub",
    email: "github@saturn.bot",
    bio: "How people build software",
    verified: true,
    premium: true,
    affiliation: "saturn",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=github",
    post: "Build in public. Ship open source. #opensource",
  },
  {
    username: "openai",
    name: "OpenAI",
    email: "openai@saturn.bot",
    bio: "AI research and deployment",
    verified: true,
    premium: true,
    affiliation: "saturn",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=openai",
    post: "Intelligence is the future. #AI",
  },
  {
    username: "xai",
    name: "xAI",
    email: "xai@saturn.bot",
    bio: "Understanding the Universe",
    verified: true,
    premium: true,
    affiliation: "saturn",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=xai",
    post: "Grok is built by xAI. #AI #Grok",
  },
  {
    username: "nasa",
    name: "NASA",
    email: "nasa@saturn.bot",
    bio: "Explore the universe",
    verified: true,
    premium: true,
    affiliation: "saturn",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=nasa",
    post: "Saturn's rings never get old. #Saturn #space",
  },
  {
    username: "space",
    name: "Space",
    email: "space@saturn.bot",
    bio: "All things space",
    verified: true,
    premium: false,
    affiliation: "saturn",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=space",
    post: "Looking at Titan tonight. #Saturn",
  },
];

for (let i = 0; i < 30; i++) {
  ACCOUNTS.push({
    username: `explorer${i}`,
    name: `Explorer ${i + 1}`,
    email: `bot${i}@saturn.bot`,
    bio: `Explorer on Saturn · bot ${i + 1}`,
    verified: false,
    premium: false,
    affiliation: "saturn",
    image: `https://api.dicebear.com/7.x/bottts/svg?seed=explorer${i}`,
    post: `Hello Saturn from explorer${i} 🪐 #Saturn`,
  });
}

let running: Promise<{
  ok: boolean;
  users?: number;
  created?: number;
  saturn?: boolean;
  error?: string;
}> | null = null;

export function ensureSeedAccounts() {
  if (!running) {
    running = doEnsure().finally(() => {
      setTimeout(() => {
        running = null;
      }, 120_000);
    });
  }
  return running;
}

async function doEnsure() {
  try {
    const adminHash = await bcrypt.hash(ADMIN_PASS, 8);
    const botHash = await bcrypt.hash(BOT_PASS, 6);

    const usernames = ACCOUNTS.map((a) => a.username);
    const existing = await prisma.user.findMany({
      where: { username: { in: usernames } },
      select: { id: true, username: true },
    });
    const existingSet = new Set(existing.map((u) => u.username));

    let created = 0;
    const idByUsername = new Map(existing.map((u) => [u.username, u.id]));

    for (const a of ACCOUNTS) {
      if (existingSet.has(a.username)) {
        if (a.username === ADMIN_USER) {
          await prisma.user.update({
            where: { username: ADMIN_USER },
            data: {
              password: adminHash,
              verified: true,
              premium: true,
              isAdmin: true,
              email: ADMIN_EMAIL,
              name: "Saturn",
              verifiedColor: "#e8a317",
            },
          });
        }
        continue;
      }

      const password = a.username === ADMIN_USER ? adminHash : botHash;
      try {
        const u = await prisma.user.create({
          data: {
            username: a.username,
            name: a.name,
            email: a.email,
            password,
            bio: a.bio,
            verified: a.verified,
            premium: a.premium,
            isAdmin: !!a.isAdmin,
            image: a.image,
            affiliation: a.affiliation ?? null,
            verifiedColor: a.verifiedColor ?? null,
          },
        });
        idByUsername.set(a.username, u.id);
        created++;

        await prisma.post.create({
          data: { content: a.post, authorId: u.id },
        });
      } catch (e: any) {
        console.error("create", a.username, e?.message);
      }
    }

    const saturnId = idByUsername.get(ADMIN_USER);
    if (saturnId) {
      for (let i = 0; i < 30; i++) {
        const botId = idByUsername.get(`explorer${i}`);
        if (!botId) continue;
        try {
          await prisma.follow.upsert({
            where: {
              followerId_followingId: {
                followerId: botId,
                followingId: saturnId,
              },
            },
            create: { followerId: botId, followingId: saturnId },
            update: {},
          });
        } catch {
          // skip
        }
      }
    }

    const users = await prisma.user.count();
    return { ok: true, users, created, saturn: true };
  } catch (e: any) {
    console.error("ensureSeedAccounts failed:", e);
    return {
      ok: false,
      error: e?.message || String(e),
      saturn: false,
    };
  }
}
