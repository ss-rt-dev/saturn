import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

const SUGGESTED = [
  {
    username: "elonmusk",
    name: "Elon Musk",
    bio: "Mars & cars",
    verified: true,
    premium: true,
    seed: "elon",
    post: "The rings of Saturn look better every day. #space",
  },
  {
    username: "vercel",
    name: "Vercel",
    bio: "Develop. Preview. Ship.",
    verified: true,
    premium: true,
    seed: "vercel",
    post: "Ship faster. Deploy to the edge. #webdev",
  },
  {
    username: "nextjs",
    name: "Next.js",
    bio: "The React Framework",
    verified: true,
    premium: true,
    seed: "next",
    post: "App Router + Server Components = 🚀 #nextjs",
  },
  {
    username: "github",
    name: "GitHub",
    bio: "How people build software",
    verified: true,
    premium: true,
    seed: "github",
    post: "Build in public. Ship open source. #opensource",
  },
  {
    username: "openai",
    name: "OpenAI",
    bio: "AI research and deployment",
    verified: true,
    premium: true,
    seed: "openai",
    post: "Intelligence is the future. #AI",
  },
  {
    username: "xai",
    name: "xAI",
    bio: "Understanding the Universe",
    verified: true,
    premium: true,
    seed: "xai",
    post: "Grok is built by xAI. #AI #Grok",
  },
  {
    username: "nasa",
    name: "NASA",
    bio: "Explore the universe",
    verified: true,
    premium: true,
    seed: "nasa",
    post: "Saturn's rings never get old. #Saturn #space",
  },
  {
    username: "space",
    name: "Space",
    bio: "All things space",
    verified: true,
    premium: false,
    seed: "space",
    post: "Looking at Titan tonight. #Saturn",
  },
];

let running: Promise<{ ok: boolean; users: number }> | null = null;

/**
 * Creates @saturn + suggested accounts if missing.
 * Safe to call on every login page load (deduped).
 */
export function ensureSeedAccounts() {
  if (!running) {
    running = doEnsure().finally(() => {
      // allow retry after 30s if something failed partially
      setTimeout(() => {
        running = null;
      }, 30_000);
    });
  }
  return running;
}

async function doEnsure() {
  const email = "admin@saturn-social.de";
  const username = "saturn";
  const password = "Jopo23%?06";
  const botPassword = "BotSaturn2026!";

  const hashedAdmin = await bcrypt.hash(password, 10);
  const hashedBot = await bcrypt.hash(botPassword, 8);

  let saturn = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
  });

  if (!saturn) {
    saturn = await prisma.user.create({
      data: {
        name: "Saturn",
        username,
        email,
        password: hashedAdmin,
        verified: true,
        premium: true,
        isAdmin: true,
        bio: "Official Saturn account. Admin · Premium.",
        image:
          "https://api.dicebear.com/7.x/shapes/svg?seed=saturn&backgroundColor=e8a317",
      },
    });
    await prisma.post.create({
      data: {
        content:
          "Welcome to Saturn 🪐 The rings are open. Post something, follow people, and explore. #Saturn #welcome",
        authorId: saturn.id,
      },
    });
  } else {
    // Always reset password so login works even if DB was partially wiped
    await prisma.user.update({
      where: { id: saturn.id },
      data: {
        password: hashedAdmin,
        verified: true,
        premium: true,
        isAdmin: true,
        name: "Saturn",
        username,
        email,
      },
    });
  }

  for (const s of SUGGESTED) {
    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { username: s.username },
          { email: `${s.username}@saturn.bot` },
        ],
      },
    });
    if (existing) continue;

    const u = await prisma.user.create({
      data: {
        name: s.name,
        username: s.username,
        email: `${s.username}@saturn.bot`,
        password: hashedBot,
        verified: s.verified,
        premium: s.premium,
        bio: s.bio,
        image: `https://api.dicebear.com/7.x/avataaars/svg?seed=${s.seed}`,
      },
    });
    await prisma.post.create({
      data: { content: s.post, authorId: u.id },
    });
  }

  // A few bot followers if none
  const followerCount = await prisma.follow.count({
    where: { followingId: saturn.id },
  });

  if (followerCount < 20) {
    const need = 20 - followerCount;
    for (let i = 0; i < need; i++) {
      const uname = `explorer${followerCount + i}`;
      try {
        let bot = await prisma.user.findFirst({
          where: { username: uname },
        });
        if (!bot) {
          bot = await prisma.user.create({
            data: {
              name: `Explorer ${followerCount + i + 1}`,
              username: uname,
              email: `${uname}@saturn.bot`,
              password: hashedBot,
              bio: "Saturn explorer",
              image: `https://api.dicebear.com/7.x/bottts/svg?seed=${uname}`,
            },
          });
          await prisma.post.create({
            data: {
              content: `Hello from ${uname} 🪐 #Saturn`,
              authorId: bot.id,
            },
          });
        }
        await prisma.follow.upsert({
          where: {
            followerId_followingId: {
              followerId: bot.id,
              followingId: saturn.id,
            },
          },
          create: { followerId: bot.id, followingId: saturn.id },
          update: {},
        });
      } catch {
        // skip
      }
    }
  }

  const users = await prisma.user.count();
  return { ok: true, users };
}
